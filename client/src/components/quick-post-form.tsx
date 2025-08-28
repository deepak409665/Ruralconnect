import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { insertIdeaSchema, type InsertIdea } from "@shared/schema";
import { authService } from "@/lib/auth";
import { Edit, Image, Mic, Paperclip, X } from "lucide-react";

export function QuickPostForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      return response.json();
    },
  });

  const form = useForm<InsertIdea>({
    resolver: zodResolver(insertIdeaSchema.omit({ authorId: true })),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      priority: "medium",
      status: "proposed",
    },
  });

  const createIdeaMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const token = authService.getToken();
      const response = await fetch("/api/ideas", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });
      if (!response.ok) throw new Error("Failed to create idea");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      form.reset();
      setSelectedFiles([]);
      toast({
        title: "Idea posted successfully!",
        description: "Your idea has been shared with the community.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to post idea",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertIdea) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("categoryId", data.categoryId || "");
    formData.append("priority", data.priority || "medium");
    
    // Add selected files
    selectedFiles.forEach((file) => {
      formData.append("files", file);
    });
    
    createIdeaMutation.mutate(formData);
  };

  const handleImageUpload = () => {
    imageInputRef.current?.click();
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast({
        title: "Voice input not supported",
        description: "Your browser doesn't support voice input.",
        variant: "destructive",
      });
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const currentDescription = form.getValues("description");
      form.setValue("description", currentDescription + " " + transcript);
    };

    recognition.onerror = (event: any) => {
      toast({
        title: "Voice input error",
        description: "Failed to capture voice input. Please try again.",
        variant: "destructive",
      });
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  if (user?.role === 'government' || user?.role === 'admin') {
    return null; // These roles don't post ideas
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="title-quickPost">
          <Edit className="w-5 h-5 mr-2 text-primary" />
          Share Your Idea or Problem
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select a category..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories?.map((category: any) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.icon} {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input 
                      data-testid="input-title"
                      placeholder="Brief title for your idea or problem..." 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      data-testid="textarea-description"
                      rows={4}
                      placeholder="Describe your idea or problem in detail..." 
                      className="resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-priority">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* File upload inputs (hidden) */}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Selected files display */}
            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Selected Files:</h4>
                <div className="space-y-1">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm truncate">{file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="h-6 w-6 p-0"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Button 
                type="button" 
                variant="outline" 
                className="flex items-center space-x-2"
                onClick={handleImageUpload}
                data-testid="button-addImage"
              >
                <Image className="w-4 h-4" />
                <span>Add Image</span>
              </Button>
              
              <Button 
                type="button" 
                variant="outline" 
                className={`flex items-center space-x-2 ${isRecording ? 'bg-accent/10 text-accent border-accent/30' : ''}`}
                onClick={handleVoiceInput}
                disabled={isRecording}
                data-testid="button-voiceInput"
              >
                <Mic className="w-4 h-4" />
                <span>{isRecording ? "Recording..." : "Voice Input"}</span>
              </Button>
              
              <Button 
                type="button" 
                variant="outline" 
                className="flex items-center space-x-2"
                onClick={handleFileUpload}
                data-testid="button-attachFile"
              >
                <Paperclip className="w-4 h-4" />
                <span>Attach File</span>
              </Button>
            </div>
            
            <div className="flex justify-end space-x-3">
              <Button 
                type="button" 
                variant="outline"
                data-testid="button-saveDraft"
              >
                Save Draft
              </Button>
              <Button 
                type="submit" 
                disabled={createIdeaMutation.isPending}
                data-testid="button-postIdea"
              >
                {createIdeaMutation.isPending ? "Posting..." : "Post Idea"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
