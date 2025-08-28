import { 
  type User, 
  type InsertUser, 
  type Idea, 
  type InsertIdea,
  type Solution,
  type InsertSolution,
  type Comment,
  type InsertComment,
  type Vote,
  type InsertVote,
  type Challenge,
  type InsertChallenge,
  type Notification,
  type InsertNotification,
  type Collaboration,
  type InsertCollaboration,
  type Category
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;

  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: Omit<Category, 'id'>): Promise<Category>;

  // Idea operations
  getIdeas(limit?: number, offset?: number): Promise<Idea[]>;
  getIdea(id: string): Promise<Idea | undefined>;
  getIdeasByUser(userId: string): Promise<Idea[]>;
  getIdeasByCategory(categoryId: string): Promise<Idea[]>;
  createIdea(idea: InsertIdea): Promise<Idea>;
  updateIdea(id: string, updates: Partial<Idea>): Promise<Idea | undefined>;
  deleteIdea(id: string): Promise<boolean>;

  // Solution operations
  getSolutions(ideaId: string): Promise<Solution[]>;
  getSolution(id: string): Promise<Solution | undefined>;
  getSolutionsByUser(userId: string): Promise<Solution[]>;
  createSolution(solution: InsertSolution): Promise<Solution>;
  updateSolution(id: string, updates: Partial<Solution>): Promise<Solution | undefined>;
  deleteSolution(id: string): Promise<boolean>;

  // Comment operations
  getComments(ideaId?: string, solutionId?: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  updateComment(id: string, updates: Partial<Comment>): Promise<Comment | undefined>;
  deleteComment(id: string): Promise<boolean>;

  // Vote operations
  getVote(userId: string, ideaId?: string, solutionId?: string, commentId?: string): Promise<Vote | undefined>;
  createVote(vote: InsertVote): Promise<Vote>;
  updateVote(id: string, type: string): Promise<Vote | undefined>;
  deleteVote(id: string): Promise<boolean>;

  // Challenge operations
  getChallenges(): Promise<Challenge[]>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  updateChallenge(id: string, updates: Partial<Challenge>): Promise<Challenge | undefined>;

  // Notification operations
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<boolean>;

  // Collaboration operations
  getCollaborations(solutionId: string): Promise<Collaboration[]>;
  createCollaboration(collaboration: InsertCollaboration): Promise<Collaboration>;
  updateCollaboration(id: string, updates: Partial<Collaboration>): Promise<Collaboration | undefined>;

  // Dashboard stats
  getUserStats(userId: string): Promise<{
    ideasPosted: number;
    solutionsReceived: number;
    approvedProjects: number;
    impactScore: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private categories: Map<string, Category> = new Map();
  private ideas: Map<string, Idea> = new Map();
  private solutions: Map<string, Solution> = new Map();
  private comments: Map<string, Comment> = new Map();
  private votes: Map<string, Vote> = new Map();
  private challenges: Map<string, Challenge> = new Map();
  private notifications: Map<string, Notification> = new Map();
  private collaborations: Map<string, Collaboration> = new Map();

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize categories
    const defaultCategories: Category[] = [
      { id: '1', name: 'Agriculture', icon: '🌾', description: 'Farming and crop management' },
      { id: '2', name: 'Water Management', icon: '💧', description: 'Water supply and conservation' },
      { id: '3', name: 'Healthcare', icon: '🏥', description: 'Medical services and health' },
      { id: '4', name: 'Education', icon: '🎓', description: 'Learning and skill development' },
      { id: '5', name: 'Energy', icon: '⚡', description: 'Power and renewable energy' },
      { id: '6', name: 'Infrastructure', icon: '🛣️', description: 'Roads, buildings, and facilities' },
    ];

    defaultCategories.forEach(category => {
      this.categories.set(category.id, category);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const id = randomUUID();
    const newCategory: Category = { ...category, id };
    this.categories.set(id, newCategory);
    return newCategory;
  }

  async getIdeas(limit = 50, offset = 0): Promise<Idea[]> {
    const allIdeas = Array.from(this.ideas.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
    return allIdeas.slice(offset, offset + limit);
  }

  async getIdea(id: string): Promise<Idea | undefined> {
    return this.ideas.get(id);
  }

  async getIdeasByUser(userId: string): Promise<Idea[]> {
    return Array.from(this.ideas.values()).filter(idea => idea.authorId === userId);
  }

  async getIdeasByCategory(categoryId: string): Promise<Idea[]> {
    return Array.from(this.ideas.values()).filter(idea => idea.categoryId === categoryId);
  }

  async createIdea(insertIdea: InsertIdea): Promise<Idea> {
    const id = randomUUID();
    const idea: Idea = {
      ...insertIdea,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      upvotes: 0,
      downvotes: 0,
      commentsCount: 0,
      solutionsCount: 0,
      impactScore: 0,
    };
    this.ideas.set(id, idea);
    return idea;
  }

  async updateIdea(id: string, updates: Partial<Idea>): Promise<Idea | undefined> {
    const idea = this.ideas.get(id);
    if (!idea) return undefined;
    const updatedIdea = { ...idea, ...updates, updatedAt: new Date() };
    this.ideas.set(id, updatedIdea);
    return updatedIdea;
  }

  async deleteIdea(id: string): Promise<boolean> {
    return this.ideas.delete(id);
  }

  async getSolutions(ideaId: string): Promise<Solution[]> {
    return Array.from(this.solutions.values()).filter(solution => solution.ideaId === ideaId);
  }

  async getSolution(id: string): Promise<Solution | undefined> {
    return this.solutions.get(id);
  }

  async getSolutionsByUser(userId: string): Promise<Solution[]> {
    return Array.from(this.solutions.values()).filter(solution => solution.authorId === userId);
  }

  async createSolution(insertSolution: InsertSolution): Promise<Solution> {
    const id = randomUUID();
    const solution: Solution = {
      ...insertSolution,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      upvotes: 0,
    };
    this.solutions.set(id, solution);

    // Update idea solutions count
    const idea = this.ideas.get(insertSolution.ideaId);
    if (idea) {
      await this.updateIdea(idea.id, { solutionsCount: (idea.solutionsCount || 0) + 1 });
    }

    return solution;
  }

  async updateSolution(id: string, updates: Partial<Solution>): Promise<Solution | undefined> {
    const solution = this.solutions.get(id);
    if (!solution) return undefined;
    const updatedSolution = { ...solution, ...updates, updatedAt: new Date() };
    this.solutions.set(id, updatedSolution);
    return updatedSolution;
  }

  async deleteSolution(id: string): Promise<boolean> {
    const solution = this.solutions.get(id);
    if (solution) {
      const idea = this.ideas.get(solution.ideaId);
      if (idea) {
        await this.updateIdea(idea.id, { solutionsCount: Math.max(0, (idea.solutionsCount || 0) - 1) });
      }
    }
    return this.solutions.delete(id);
  }

  async getComments(ideaId?: string, solutionId?: string): Promise<Comment[]> {
    return Array.from(this.comments.values()).filter(comment => 
      (ideaId && comment.ideaId === ideaId) || (solutionId && comment.solutionId === solutionId)
    );
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = {
      ...insertComment,
      id,
      createdAt: new Date(),
      upvotes: 0,
    };
    this.comments.set(id, comment);

    // Update idea comments count
    if (insertComment.ideaId) {
      const idea = this.ideas.get(insertComment.ideaId);
      if (idea) {
        await this.updateIdea(idea.id, { commentsCount: (idea.commentsCount || 0) + 1 });
      }
    }

    return comment;
  }

  async updateComment(id: string, updates: Partial<Comment>): Promise<Comment | undefined> {
    const comment = this.comments.get(id);
    if (!comment) return undefined;
    const updatedComment = { ...comment, ...updates };
    this.comments.set(id, updatedComment);
    return updatedComment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const comment = this.comments.get(id);
    if (comment && comment.ideaId) {
      const idea = this.ideas.get(comment.ideaId);
      if (idea) {
        await this.updateIdea(idea.id, { commentsCount: Math.max(0, (idea.commentsCount || 0) - 1) });
      }
    }
    return this.comments.delete(id);
  }

  async getVote(userId: string, ideaId?: string, solutionId?: string, commentId?: string): Promise<Vote | undefined> {
    return Array.from(this.votes.values()).find(vote => 
      vote.userId === userId && 
      vote.ideaId === ideaId && 
      vote.solutionId === solutionId && 
      vote.commentId === commentId
    );
  }

  async createVote(insertVote: InsertVote): Promise<Vote> {
    const id = randomUUID();
    const vote: Vote = {
      ...insertVote,
      id,
      createdAt: new Date(),
    };
    this.votes.set(id, vote);

    // Update vote counts
    if (insertVote.ideaId) {
      const idea = this.ideas.get(insertVote.ideaId);
      if (idea) {
        const upvotes = insertVote.type === 'upvote' ? (idea.upvotes || 0) + 1 : idea.upvotes || 0;
        const downvotes = insertVote.type === 'downvote' ? (idea.downvotes || 0) + 1 : idea.downvotes || 0;
        await this.updateIdea(idea.id, { upvotes, downvotes });
      }
    }

    return vote;
  }

  async updateVote(id: string, type: string): Promise<Vote | undefined> {
    const vote = this.votes.get(id);
    if (!vote) return undefined;
    const updatedVote = { ...vote, type };
    this.votes.set(id, updatedVote);
    return updatedVote;
  }

  async deleteVote(id: string): Promise<boolean> {
    return this.votes.delete(id);
  }

  async getChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    return this.challenges.get(id);
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const id = randomUUID();
    const challenge: Challenge = {
      ...insertChallenge,
      id,
      createdAt: new Date(),
      participantsCount: 0,
    };
    this.challenges.set(id, challenge);
    return challenge;
  }

  async updateChallenge(id: string, updates: Partial<Challenge>): Promise<Challenge | undefined> {
    const challenge = this.challenges.get(id);
    if (!challenge) return undefined;
    const updatedChallenge = { ...challenge, ...updates };
    this.challenges.set(id, updatedChallenge);
    return updatedChallenge;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      createdAt: new Date(),
      read: false,
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationRead(id: string): Promise<boolean> {
    const notification = this.notifications.get(id);
    if (!notification) return false;
    this.notifications.set(id, { ...notification, read: true });
    return true;
  }

  async getCollaborations(solutionId: string): Promise<Collaboration[]> {
    return Array.from(this.collaborations.values()).filter(collab => collab.solutionId === solutionId);
  }

  async createCollaboration(insertCollaboration: InsertCollaboration): Promise<Collaboration> {
    const id = randomUUID();
    const collaboration: Collaboration = {
      ...insertCollaboration,
      id,
      createdAt: new Date(),
    };
    this.collaborations.set(id, collaboration);
    return collaboration;
  }

  async updateCollaboration(id: string, updates: Partial<Collaboration>): Promise<Collaboration | undefined> {
    const collaboration = this.collaborations.get(id);
    if (!collaboration) return undefined;
    const updatedCollaboration = { ...collaboration, ...updates };
    this.collaborations.set(id, updatedCollaboration);
    return updatedCollaboration;
  }

  async getUserStats(userId: string): Promise<{
    ideasPosted: number;
    solutionsReceived: number;
    approvedProjects: number;
    impactScore: number;
  }> {
    const userIdeas = await this.getIdeasByUser(userId);
    const ideasPosted = userIdeas.length;
    
    const solutionsReceived = userIdeas.reduce((sum, idea) => sum + (idea.solutionsCount || 0), 0);
    
    const approvedProjects = userIdeas.filter(idea => idea.status === 'approved' || idea.status === 'completed').length;
    
    const impactScore = userIdeas.reduce((sum, idea) => sum + (idea.impactScore || 0), 0);

    return {
      ideasPosted,
      solutionsReceived,
      approvedProjects,
      impactScore,
    };
  }
}

export const storage = new MemStorage();
