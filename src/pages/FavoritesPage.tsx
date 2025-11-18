import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Heart, 
  X, 
  Search, 
  Share2, 
  MessageSquare,
  BookOpen,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Star,
  Bookmark,
  Calendar,
  Home,
  PawPrint,
  Stethoscope,
  Utensils,
  MapPin,
  Users,
  Phone,
  Mail,
  HeartOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { useFavorites } from "@/hooks/useFavorites";
import type { FavoritePet } from "@/hooks/useFavorites";

// Mock data for favorites
const mockFavoritePets = [
  {
    id: "1",
    name: "Bruno",
    type: "dog",
    breed: "Indian Pariah",
    age: "1.5 years",
    location: "Delhi",
    image: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    addedDate: new Date().toISOString()
  },
  {
    id: "2",
    name: "Milo",
    type: "cat",
    breed: "Bombay Cat",
    age: "8 months",
    location: "Gurgaon",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    addedDate: new Date().toISOString()
  },
  {
    id: "3",
    name: "Rex",
    type: "dog",
    breed: "Rajapalayam",
    age: "2 years",
    location: "Noida",
    image: "https://images.unsplash.com/photo-1583511655826-05700d52f4a9?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    addedDate: new Date().toISOString()
  }
];

// Mock AI Chat Message Interface
interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

// Mock AI Match Score
const calculateAIMatchScore = (pet: FavoritePet): number => {
  let score = 50; // Base score
  
  if (pet.type === 'dog') score += 10;
  if (pet.breed?.toLowerCase().includes('pariah')) score += 15;
  if (pet.age && parseInt(pet.age) < 2) score += 10;
  
  return Math.min(100, Math.max(0, score));
};

// Mock AI Chat Advisor
const AIChatAdvisor = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      content: "Hello! I'm your pet adoption advisor. Ask me anything about these pets or compare them to help make your decision easier.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    setTimeout(() => {
      const responses = [
        "That's a great question! Based on my analysis, I'd recommend considering the pet's energy level and how it matches your lifestyle.",
        "I can help you compare the size, temperament, and care requirements of these pets. What would you like to know more about?",
        "Many adopters find it helpful to consider their living situation and daily routine when choosing between these pets.",
        "Both pets have their unique qualities. The right choice depends on what you're looking for in a companion.",
        "I can see you're interested in these pets. Would you like me to highlight the key differences between them?"
      ];
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    }, 1000);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          AI Adoption Advisor
        </CardTitle>
      </CardHeader>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  message.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p className="text-xs opacity-70 mt-1 text-right">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="border-t p-4">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            placeholder="Ask about these pets..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1"
          />
          <Button type="submit">Send</Button>
        </form>
      </div>
    </Card>
  );
};

// Pet Comparison Component
const ComparePets = ({ pets, onClose }: { pets: FavoritePet[], onClose: () => void }) => {
  if (pets.length === 0) return null;

  const attributes = [
    { name: 'Breed', key: 'breed' },
    { name: 'Age', key: 'age' },
    { name: 'Size', key: 'size' },
    { name: 'Temperament', key: 'temperament' },
    { name: 'Energy Level', key: 'energy' },
    { name: 'Good with Kids', key: 'goodWithKids' },
    { name: 'Good with Pets', key: 'goodWithPets' },
    { name: 'Training Needs', key: 'training' },
    { name: 'Grooming Needs', key: 'grooming' }
  ];

  const mockPetData: Record<string, Record<string, string>> = {
    '1': {
      temperament: 'Friendly, Playful, Energetic',
      energy: 'High',
      goodWithKids: 'Yes',
      goodWithPets: 'Yes, with proper introduction',
      training: 'Moderate - Eager to please but needs consistency',
      grooming: 'Weekly brushing, seasonal shedding'
    },
    '2': {
      temperament: 'Gentle, Affectionate, Calm',
      energy: 'Low to Moderate',
      goodWithKids: 'Yes, older children',
      goodWithPets: 'Yes, especially with other cats',
      training: 'Low - Litter box trained, may learn basic commands',
      grooming: 'Weekly brushing, regular nail trimming'
    },
    '3': {
      temperament: 'Loyal, Intelligent, Active',
      energy: 'High',
      goodWithKids: 'Yes, with supervision',
      goodWithPets: 'Yes, with proper socialization',
      training: 'High - Very trainable, enjoys learning',
      grooming: 'Weekly brushing, regular baths'
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-6xl max-h-[90vh] flex flex-col">
        <CardHeader className="border-b flex flex-row items-center justify-between">
          <CardTitle>Compare Pets</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pets.map((pet) => (
              <div key={pet.id} className="space-y-4">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                  <img
                    src={pet.image}
                    alt={pet.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder-pet.png';
                    }}
                  />
                  <Badge className="absolute top-2 left-2 capitalize">{pet.type}</Badge>
                </div>
                <div>
                  <h3 className="text-xl font-semibold">{pet.name}</h3>
                  <p className="text-muted-foreground">{pet.breed}</p>
                  <div className="mt-2">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4" />
                      <span>{pet.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>Added {new Date(pet.addedDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {attributes.map((attr) => {
                    let value = mockPetData[pet.id]?.[attr.key] || 
                              (pet as any)[attr.key] || 
                              'N/A';
                    
                    if (attr.key === 'size' && !value) {
                      value = pet.breed?.toLowerCase().includes('pariah') ? 'Medium' :
                             pet.breed?.toLowerCase().includes('bombay') ? 'Small' :
                             'Medium to Large';
                    }

                    return (
                      <div key={attr.key} className="space-y-1">
                        <p className="text-sm font-medium">{attr.name}</p>
                        <div className="flex items-center gap-2">
                          {attr.key === 'goodWithKids' || attr.key === 'goodWithPets' ? (
                            value.toLowerCase() === 'yes' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-yellow-500" />
                            )
                          ) : null}
                          <p className="text-sm text-muted-foreground">
                            {value}
                          </p>
                        </div>
                        <Separator />
                      </div>
                    );
                  })}
                </div>

                <Button asChild className="w-full">
                  <Link to={`/animal/${pet.id}`}>View Full Profile</Link>
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Card>
    </div>
  );
};

// Resource Card Component
const ResourceCard = ({ 
  title, 
  description, 
  icon: Icon, 
  actionText, 
  actionLink 
}: { 
  title: string; 
  description: string; 
  icon: React.ComponentType<{ className?: string }>; 
  actionText: string; 
  actionLink: string;
}) => (
  <Card className="h-full flex flex-col">
    <CardHeader className="pb-2">
      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-2">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <CardTitle className="text-lg">{title}</CardTitle>
    </CardHeader>
    <CardContent className="flex-1">
      <p className="text-muted-foreground text-sm">{description}</p>
    </CardContent>
    <CardFooter>
      <Button variant="link" className="p-0" asChild>
        <a href={actionLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
          {actionText} <ArrowRight className="h-4 w-4 ml-1" />
        </a>
      </Button>
    </CardFooter>
  </Card>
);

const FavoritesPage = () => {
  const { favorites, removeFromFavorites } = useFavorites();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedForComparison, setSelectedForComparison] = useState<Set<string>>(new Set());
  const [showComparison, setShowComparison] = useState(false);
  const [activeTab, setActiveTab] = useState("favorites");
  const { toast } = useToast();

  // Use mock data if favorites is empty
  const displayFavorites = favorites.length > 0 ? favorites : mockFavoritePets;

  // Filter favorites based on search term
  const filteredFavorites = displayFavorites.filter((pet) =>
    pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pet.breed?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
    pet.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Toggle pet selection for comparison
  const togglePetSelection = (petId: string) => {
    setSelectedForComparison(prev => {
      const newSet = new Set(prev);
      if (newSet.has(petId)) {
        newSet.delete(petId);
      } else {
        if (newSet.size < 3) {
          newSet.add(petId);
        } else {
          toast({
            title: "Maximum selection reached",
            description: "You can compare up to 3 pets at a time.",
            variant: "destructive",
          });
        }
      }
      return newSet;
    });
  };

  // Get selected pets for comparison
  const selectedPets = displayFavorites.filter(pet => selectedForComparison.has(pet.id));

  // Handle remove from favorites
  const handleRemoveFavorite = (petId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromFavorites(petId);
    setSelectedForComparison(prev => {
      const newSet = new Set(prev);
      newSet.delete(petId);
      return newSet;
    });
    toast({
      title: "Removed from favorites",
      description: "This pet has been removed from your favorites.",
    });
  };

  // Resources data
  const resources = [
    {
      id: 1,
      title: "Adoption Guide",
      description: "Everything you need to know about adopting a pet, from preparation to bringing them home.",
      icon: BookOpen,
      actionText: "View Guide",
      actionLink: "/adoption-guides"
    },
    {
      id: 2,
      title: "Pet Care 101",
      description: "Essential tips for feeding, grooming, and keeping your new pet happy and healthy.",
      icon: PawPrint,
      actionText: "Learn More",
      actionLink: "/resources/pet-care"
    },
    {
      id: 3,
      title: "Training Resources",
      description: "Basic training techniques and resources for your new dog or cat.",
      icon: Star,
      actionText: "Explore Training",
      actionLink: "/resources/training"
    },
    {
      id: 4,
      title: "Pet-Proofing Your Home",
      description: "Make your home safe and comfortable for your new furry family member.",
      icon: Home,
      actionText: "Safety Tips",
      actionLink: "/resources/pet-proofing"
    },
    {
      id: 5,
      title: "Veterinary Care Guide",
      description: "What to expect during vet visits and how to keep up with your pet's health.",
      icon: Stethoscope,
      actionText: "Health Resources",
      actionLink: "/resources/veterinary-care"
    },
    {
      id: 6,
      title: "Pet Nutrition",
      description: "Learn about proper nutrition for your pet's age, size, and breed.",
      icon: Utensils,
      actionText: "Nutrition Guide",
      actionLink: "/resources/nutrition"
    }
  ];

  // Filter resources based on search term when on resources tab
  const filteredResources = activeTab === "resources" ? 
    resources.filter(resource => 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) : [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-2">Your Favorites</h1>
        <p className="text-muted-foreground">
          {activeTab === "favorites" 
            ? "Manage your saved pets and compare your favorites"
            : "Helpful resources for new pet parents"}
        </p>
      </div>

      <Tabs 
        defaultValue="favorites" 
        className="w-full"
        onValueChange={(value) => setActiveTab(value)}
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <TabsList className="grid w-full md:w-auto grid-cols-2">
            <TabsTrigger value="favorites">My Favorites ({displayFavorites.length})</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>
          
          <div className="w-full md:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${activeTab === 'favorites' ? 'favorites' : 'resources'}...`}
                className="pl-10 w-full md:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <TabsContent value="favorites" className="space-y-6">
          {filteredFavorites.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedForComparison.size > 0 ? "default" : "outline"}
                  onClick={() => {
                        if (selectedForComparison.size > 0) {
                          setShowComparison(true);
                        } else {
                          toast({
                            title: "No pets selected",
                            description: "Please select at least one pet to compare.",
                          });
                        }
                      }}
                  disabled={selectedForComparison.size === 0}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Compare ({selectedForComparison.size})
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                        if (selectedForComparison.size > 0) {
                          setSelectedForComparison(new Set());
                          toast({
                            title: "Selection cleared",
                            description: "Your selection has been cleared.",
                          });
                        }
                      }}
                  disabled={selectedForComparison.size === 0}
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFavorites.map((pet) => {
                  const matchScore = calculateAIMatchScore(pet);
                  
                  return (
                    <Card 
                      key={pet.id} 
                      className={`overflow-hidden transition-all ${
                        selectedForComparison.has(pet.id) ? "ring-2 ring-primary" : ""
                      }`}
                      onClick={() => togglePetSelection(pet.id)}
                    >
                      <div className="relative">
                        <img
                          src={pet.image}
                          alt={pet.name}
                          className="w-full h-48 object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/placeholder-pet.png';
                          }}
                        />
                        <Badge 
                          className="absolute top-2 left-2 capitalize"
                          variant={selectedForComparison.has(pet.id) ? "default" : "secondary"}
                        >
                          {pet.type}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 hover:bg-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFavorite(pet.id, e);
                          }}
                        >
                          <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                        </Button>
                      </div>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg">{pet.name}</h3>
                            <p className="text-sm text-muted-foreground">{pet.breed}</p>
                          </div>
                          <Checkbox
                            checked={selectedForComparison.has(pet.id)}
                            onCheckedChange={() => togglePetSelection(pet.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="h-5 w-5 rounded-full"
                          />
                        </div>
                        <div className="mt-4 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Match Score</span>
                            <span className="font-medium">
                              {matchScore}%
                            </span>
                          </div>
                          <Progress value={matchScore} className="h-2" />
                        </div>
                        <div className="mt-4 flex items-center justify-between text-sm">
                          <div className="flex items-center text-muted-foreground">
                            <MapPin className="h-4 w-4 mr-1" />
                            <span>{pet.location}</span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-primary"
                            asChild
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Link to={`/animal/${pet.id}`}>View Details</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-center py-12 space-y-4">
              <HeartOff className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="text-lg font-medium">No favorites yet</h3>
              <p className="text-muted-foreground">
                {searchTerm 
                  ? "No pets match your search. Try a different term."
                  : "Save pets you're interested in by clicking the heart icon."}
              </p>
              {!searchTerm && (
                <Button asChild>
                  <Link to="/adopt">Browse Pets</Link>
                </Button>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.length > 0 ? (
              filteredResources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  title={resource.title}
                  description={resource.description}
                  icon={resource.icon}
                  actionText={resource.actionText}
                  actionLink={resource.actionLink}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12 space-y-4">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="text-lg font-medium">No resources found</h3>
                <p className="text-muted-foreground">
                  {searchTerm 
                    ? "No resources match your search. Try a different term."
                    : "No resources available at the moment."}
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* AI Chat Advisor - Only show when pets are selected */}
      {selectedForComparison.size > 0 && (
        <div className="fixed bottom-6 right-6 w-full max-w-md">
          <AIChatAdvisor />
        </div>
      )}

      {/* Comparison Modal */}
      {showComparison && (
        <ComparePets 
          pets={selectedPets} 
          onClose={() => setShowComparison(false)} 
        />
      )}
    </div>
  );
};

export default FavoritesPage;