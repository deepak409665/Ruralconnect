import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";
import { 
  insertUserSchema, 
  loginSchema,
  insertIdeaSchema,
  insertSolutionSchema,
  insertCommentSchema,
  insertVoteSchema,
  insertChallengeSchema,
  insertNotificationSchema,
  type User 
} from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const upload = multer({ dest: 'uploads/' });

interface AuthenticatedRequest extends express.Request {
  user?: User;
}

// JWT middleware
const authenticateToken = async (req: AuthenticatedRequest, res: Express.Response, next: Express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Role-based authorization
const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Express.Response, next: Express.NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Map<string, WebSocket>();
  
  wss.on('connection', (ws: WebSocket, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    
    if (!token) {
      ws.close(1008, 'Token required');
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      clients.set(decoded.userId, ws);
      
      ws.on('close', () => {
        clients.delete(decoded.userId);
      });
      
      ws.on('message', async (message) => {
        try {
          const data = JSON.parse(message.toString());
          // Handle different message types
          switch (data.type) {
            case 'ping':
              ws.send(JSON.stringify({ type: 'pong' }));
              break;
          }
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      });
      
    } catch (error) {
      ws.close(1008, 'Invalid token');
    }
  });

  // Broadcast notification to user
  const notifyUser = (userId: string, notification: any) => {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'notification',
        data: notification
      }));
    }
  };

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user exists
      const existingUser = await storage.getUserByUsername(userData.username) || 
                          await storage.getUserByEmail(userData.email);
      
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({ user: { ...user, password: undefined }, token });
    } catch (error) {
      res.status(400).json({ message: 'Invalid registration data' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({ user: { ...user, password: undefined }, token });
    } catch (error) {
      res.status(400).json({ message: 'Invalid login data' });
    }
  });

  app.get('/api/auth/me', authenticateToken, async (req: AuthenticatedRequest, res) => {
    res.json({ user: { ...req.user!, password: undefined } });
  });

  // Categories routes
  app.get('/api/categories', async (req, res) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });

  // Ideas routes
  app.get('/api/ideas', async (req, res) => {
    const { limit = '50', offset = '0' } = req.query;
    const ideas = await storage.getIdeas(parseInt(limit as string), parseInt(offset as string));
    
    // Get additional data for each idea
    const enrichedIdeas = await Promise.all(ideas.map(async (idea) => {
      const author = await storage.getUser(idea.authorId);
      const category = idea.categoryId ? await storage.getCategories().then(cats => cats.find(c => c.id === idea.categoryId)) : null;
      return {
        ...idea,
        author: author ? { ...author, password: undefined } : null,
        category,
      };
    }));
    
    res.json(enrichedIdeas);
  });

  app.get('/api/ideas/:id', async (req, res) => {
    const idea = await storage.getIdea(req.params.id);
    if (!idea) {
      return res.status(404).json({ message: 'Idea not found' });
    }
    
    const author = await storage.getUser(idea.authorId);
    const category = idea.categoryId ? await storage.getCategories().then(cats => cats.find(c => c.id === idea.categoryId)) : null;
    
    res.json({
      ...idea,
      author: author ? { ...author, password: undefined } : null,
      category,
    });
  });

  app.post('/api/ideas', authenticateToken, upload.array('files'), async (req: AuthenticatedRequest, res) => {
    try {
      const ideaData = insertIdeaSchema.parse({
        ...req.body,
        authorId: req.user!.id,
        images: req.files ? (req.files as Express.Multer.File[]).filter(f => f.mimetype.startsWith('image/')).map(f => f.filename) : [],
        attachments: req.files ? (req.files as Express.Multer.File[]).filter(f => !f.mimetype.startsWith('image/')).map(f => f.filename) : [],
      });
      
      const idea = await storage.createIdea(ideaData);
      
      // Create notification for government officials
      const govOfficials = await storage.getUsersByRole('government');
      for (const official of govOfficials) {
        const notification = await storage.createNotification({
          userId: official.id,
          type: 'idea_update',
          title: 'New Idea Submitted',
          message: `New idea "${idea.title}" requires review`,
          relatedId: idea.id,
        });
        notifyUser(official.id, notification);
      }
      
      res.status(201).json(idea);
    } catch (error) {
      res.status(400).json({ message: 'Invalid idea data' });
    }
  });

  app.patch('/api/ideas/:id', authenticateToken, async (req: AuthenticatedRequest, res) => {
    const idea = await storage.getIdea(req.params.id);
    if (!idea) {
      return res.status(404).json({ message: 'Idea not found' });
    }

    // Check permissions
    if (idea.authorId !== req.user!.id && !['government', 'admin'].includes(req.user!.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    const updatedIdea = await storage.updateIdea(req.params.id, req.body);
    res.json(updatedIdea);
  });

  // Solutions routes
  app.get('/api/ideas/:ideaId/solutions', async (req, res) => {
    const solutions = await storage.getSolutions(req.params.ideaId);
    
    const enrichedSolutions = await Promise.all(solutions.map(async (solution) => {
      const author = await storage.getUser(solution.authorId);
      return {
        ...solution,
        author: author ? { ...author, password: undefined } : null,
      };
    }));
    
    res.json(enrichedSolutions);
  });

  app.post('/api/solutions', authenticateToken, upload.array('files'), async (req: AuthenticatedRequest, res) => {
    try {
      const solutionData = insertSolutionSchema.parse({
        ...req.body,
        authorId: req.user!.id,
        attachments: req.files ? (req.files as Express.Multer.File[]).map(f => f.filename) : [],
        costEstimate: req.body.costEstimate ? parseInt(req.body.costEstimate) : undefined,
      });
      
      const solution = await storage.createSolution(solutionData);
      
      // Notify idea author
      const idea = await storage.getIdea(solutionData.ideaId);
      if (idea) {
        const notification = await storage.createNotification({
          userId: idea.authorId,
          type: 'new_solution',
          title: 'New Solution Received',
          message: `Someone proposed a solution for "${idea.title}"`,
          relatedId: solution.id,
        });
        notifyUser(idea.authorId, notification);
      }
      
      res.status(201).json(solution);
    } catch (error) {
      res.status(400).json({ message: 'Invalid solution data' });
    }
  });

  // Comments routes
  app.get('/api/comments', async (req, res) => {
    const { ideaId, solutionId } = req.query;
    const comments = await storage.getComments(ideaId as string, solutionId as string);
    
    const enrichedComments = await Promise.all(comments.map(async (comment) => {
      const author = await storage.getUser(comment.authorId);
      return {
        ...comment,
        author: author ? { ...author, password: undefined } : null,
      };
    }));
    
    res.json(enrichedComments);
  });

  app.post('/api/comments', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const commentData = insertCommentSchema.parse({
        ...req.body,
        authorId: req.user!.id,
      });
      
      const comment = await storage.createComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      res.status(400).json({ message: 'Invalid comment data' });
    }
  });

  // Votes routes
  app.post('/api/votes', authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const voteData = insertVoteSchema.parse({
        ...req.body,
        userId: req.user!.id,
      });
      
      // Check if vote already exists
      const existingVote = await storage.getVote(
        req.user!.id,
        voteData.ideaId,
        voteData.solutionId,
        voteData.commentId
      );
      
      if (existingVote) {
        if (existingVote.type === voteData.type) {
          // Remove vote if same type
          await storage.deleteVote(existingVote.id);
          return res.json({ message: 'Vote removed' });
        } else {
          // Update vote type
          const updatedVote = await storage.updateVote(existingVote.id, voteData.type);
          return res.json(updatedVote);
        }
      }
      
      const vote = await storage.createVote(voteData);
      res.status(201).json(vote);
    } catch (error) {
      res.status(400).json({ message: 'Invalid vote data' });
    }
  });

  // Challenges routes
  app.get('/api/challenges', async (req, res) => {
    const challenges = await storage.getChallenges();
    res.json(challenges);
  });

  app.post('/api/challenges', authenticateToken, requireRole(['admin', 'government']), async (req: AuthenticatedRequest, res) => {
    try {
      const challengeData = insertChallengeSchema.parse(req.body);
      const challenge = await storage.createChallenge(challengeData);
      res.status(201).json(challenge);
    } catch (error) {
      res.status(400).json({ message: 'Invalid challenge data' });
    }
  });

  // Notifications routes
  app.get('/api/notifications', authenticateToken, async (req: AuthenticatedRequest, res) => {
    const notifications = await storage.getNotifications(req.user!.id);
    res.json(notifications);
  });

  app.patch('/api/notifications/:id/read', authenticateToken, async (req: AuthenticatedRequest, res) => {
    const success = await storage.markNotificationRead(req.params.id);
    if (!success) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json({ message: 'Notification marked as read' });
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', authenticateToken, async (req: AuthenticatedRequest, res) => {
    const stats = await storage.getUserStats(req.user!.id);
    res.json(stats);
  });

  // File upload endpoint
  app.post('/api/upload', authenticateToken, upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    res.json({
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: `/uploads/${req.file.filename}`,
    });
  });

  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  return httpServer;
}
