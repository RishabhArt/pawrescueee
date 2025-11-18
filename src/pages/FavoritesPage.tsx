import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Heart, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  Trash2, 
  Sparkles,
  GitCompare,
  Share2,
  Tag,
  FileText,
  CheckCircle2,
  MessageSquare,
  TrendingUp,
  Star,
  Zap,
  BookOpen,
  Brain,
  Target,
  Calculator
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFavorites } from "@/hooks/useFavorites";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const FavoritesPage = () => {
  const { favorites, removeFromFavorites } = useFavorites();
  const [selectedForComparison, setSelectedForComparison] = useState<string[]>([]);
  const [chatMessages, setChatMessages] = useState<Array<{role: string, content: string}>>([
    { role: "assistant", content: "Hi! 👋 I'm your AI Adoption Advisor. I can help you choose the perfect pet from your favorites, answer questions about pet care, and guide you through the adoption process. What would you like to know?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [adoptionReadiness, setAdoptionReadiness] = useState({
    hasExperience: false,
    hasTime: false,
    hasSpace: false,
    hasFinances: false,
    familyAgreed: false,
    researched: false
  });
  const [costCalculator, setCostCalculator] = useState({
    petType: "Dog",
    petSize: "Medium",
    petAge: "Adult"
  });

  const handleRemoveFavorite = (id: string) => {
    removeFromFavorites(id);
    toast({ description: "Removed from favorites" });
  };

  const toggleComparison = (id: string) => {
    setSelectedForComparison(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : prev.length < 3 
          ? [...prev, id]
          : prev
    );
  };

  const calculateAIMatchScore = (animal: any) => {
    let score = 50;
    if (animal.type === "Dog") score += 10;
    if (animal.age.includes("2") || animal.age.includes("1")) score += 15;
    if (animal.location.includes("Mumbai") || animal.location.includes("Delhi")) score += 10;
    score += Math.random() * 15;
    return Math.min(Math.round(score), 98);
  };

  const getAIRecommendations = () => {
    const types = favorites.map(f => f.type);
    const mostCommon = types.length > 0 ? types.sort((a,b) =>
      types.filter(v => v === a).length - types.filter(v => v === b).length
    ).pop() : "Dog";
    
    return [
      { name: "Max", type: mostCommon, breed: "Golden Retriever", age: "3 years", matchScore: 94, reason: "Perfect match based on your preferences!" },
      { name: "Bella", type: mostCommon, breed: "Labrador Mix", age: "2 years", matchScore: 89, reason: "Similar characteristics to your favorites" },
      { name: "Charlie", type: mostCommon === "Dog" ? "Cat" : "Dog", breed: "Domestic Shorthair", age: "1 year", matchScore: 82, reason: "Great alternative option" }
    ];
  };

  const handleAIChatSend = () => {
    if (!chatInput.trim()) return;
    
    const userMessage = chatInput;
    setChatMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setChatInput("");

    setTimeout(() => {
      let response = "";
      const lowerInput = userMessage.toLowerCase();
      
      if (lowerInput.includes("recommend") || lowerInput.includes("suggest")) {
        response = "Based on your favorites, I recommend focusing on animals with medium energy levels and friendly temperaments. From your list, Luna seems like an excellent match! She's well-trained, good with families, and has a gentle nature. Would you like me to compare her with other options?";
      } else if (lowerInput.includes("compare")) {
        response = "I can help you compare your favorite pets! The key factors to consider are: energy level, space requirements, experience needed, time commitment, and compatibility with your lifestyle. Select 2-3 pets from your favorites using the comparison tool, and I'll provide a detailed analysis.";
      } else if (lowerInput.includes("care") || lowerInput.includes("cost")) {
        response = "Pet care costs typically include: food ($50-100/month), veterinary care ($200-500/year), grooming ($30-90/session), supplies ($20-50/month), and unexpected medical expenses. Dogs generally require more financial commitment than cats. Would you like specific care tips for any of your favorite pets?";
      } else if (lowerInput.includes("ready") || lowerInput.includes("prepared")) {
        response = "Great question! Use the Adoption Readiness Checklist in the tab above to assess if you're ready. Key factors include: having adequate time (2-3 hours daily), stable finances, appropriate living space, family agreement, and researched pet care. What's your biggest concern about adoption?";
      } else {
        response = "That's a great question! Generally, I recommend visiting the animals in person, spending time with them, and talking to the shelter staff about their personality and needs. Each pet is unique, and finding the right match is about compatibility, not just appearance. Is there a specific pet from your favorites you'd like to know more about?";
      }
      
      setChatMessages(prev => [...prev, { role: "assistant", content: response }]);
    }, 1000);
  };

  const calculateReadinessScore = () => {
    const checklist = Object.values(adoptionReadiness);
    const completed = checklist.filter(Boolean).length;
    return Math.round((completed / checklist.length) * 100);
  };

  const getComparisonData = () => {
    return selectedForComparison.map(id => favorites.find(f => f.id === id)).filter(Boolean);
  };

  const handleShareFavorites = async () => {
    const shareText = `Check out my favorite pets for adoption:\n${favorites.map(f => `• ${f.name} - ${f.type}`).join('\n')}`;
    const shareUrl = window.location.origin + '/adopt';
    
    // Try clipboard first as it's more reliable
    try {
      await navigator.clipboard.writeText(shareText + '\n\n' + shareUrl);
      toast({ 
        title: "Copied to clipboard!",
        description: "Your favorites list has been copied. Share it anywhere!" 
      });
    } catch (clipboardError) {
      // If clipboard fails, show a dialog with the text to copy manually
      toast({ 
        title: "Share your favorites",
        description: shareText + '\n\n' + shareUrl,
        variant: "default" 
      });
    }
  };

  const calculatePetCosts = () => {
    let initialCost = 0;
    let monthlyCost = 0;

    // Initial costs
    switch (costCalculator.petType) {
      case "Dog":
        initialCost = costCalculator.petSize === "Small" ? 500 : costCalculator.petSize === "Medium" ? 800 : 1200;
        break;
      case "Cat":
        initialCost = 400;
        break;
      case "Rabbit":
        initialCost = 300;
        break;
      case "Bird":
        initialCost = 350;
        break;
      default:
        initialCost = 500;
    }

    // Monthly costs
    switch (costCalculator.petType) {
      case "Dog":
        monthlyCost = costCalculator.petSize === "Small" ? 80 : costCalculator.petSize === "Medium" ? 120 : 180;
        break;
      case "Cat":
        monthlyCost = 70;
        break;
      case "Rabbit":
        monthlyCost = 50;
        break;
      case "Bird":
        monthlyCost = 45;
        break;
      default:
        monthlyCost = 80;
    }

    // Adjust for age
    if (costCalculator.petAge === "Puppy/Kitten") {
      initialCost += 200; // Additional vet visits, training
      monthlyCost += 20;
    } else if (costCalculator.petAge === "Senior") {
      monthlyCost += 30; // Additional medical care
    }

    const annualCost = monthlyCost * 12;
    const firstYearTotal = initialCost + annualCost;

    return { initialCost, monthlyCost, annualCost, firstYearTotal };
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 text-center animate-fade-in-up">
          <div className="flex items-center justify-center gap-2 mb-4">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">My Favorites</h1>
            <Badge variant="secondary" className="text-xs">
              <Sparkles className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground">
            Smart tools to help you find your perfect companion
          </p>
        </div>

        {favorites.length > 0 ? (
          <Tabs defaultValue="favorites" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
              <TabsTrigger value="favorites">
                <Heart className="h-4 w-4 mr-2" />
                My Favorites
              </TabsTrigger>
              <TabsTrigger value="ai-recommendations">
                <Brain className="h-4 w-4 mr-2" />
                AI Suggestions
              </TabsTrigger>
              <TabsTrigger value="comparison">
                <GitCompare className="h-4 w-4 mr-2" />
                Compare
              </TabsTrigger>
              <TabsTrigger value="readiness">
                <Target className="h-4 w-4 mr-2" />
                Readiness
              </TabsTrigger>
              <TabsTrigger value="ai-advisor">
                <MessageSquare className="h-4 w-4 mr-2" />
                AI Advisor
              </TabsTrigger>
            </TabsList>

            {/* Favorites Grid with AI Match Scores */}
            <TabsContent value="favorites" className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">{favorites.length} animals saved</p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleShareFavorites}>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share List
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Tag className="h-4 w-4 mr-2" />
                        Add Notes
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Notes to Favorites</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                          Keep track of your thoughts and preferences for each pet
                        </p>
                        <Textarea placeholder="Add your notes here..." />
                        <Button className="w-full">Save Notes</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.map((animal) => {
                  const matchScore = calculateAIMatchScore(animal);
                  const isSelected = selectedForComparison.includes(animal.id);
                  
                  return (
                    <Card key={animal.id} className={`hover:shadow-md transition-shadow ${isSelected ? 'ring-2 ring-primary' : ''}`}>
                      {/* AI Match Score Badge */}
                      <div className="absolute top-2 left-2 z-10">
                        <Badge variant="secondary" className="text-xs">
                          <Sparkles className="h-3 w-3 mr-1" />
                          {matchScore}% Match
                        </Badge>
                      </div>

                      <div className="relative overflow-hidden rounded-t-xl">
                        <img 
                          src={animal.image} 
                          alt={animal.name} 
                          className="w-full h-48 object-cover"
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                          <Button
                            size="sm"
                            variant={isSelected ? "default" : "secondary"}
                            onClick={() => toggleComparison(animal.id)}
                          >
                            <Checkbox checked={isSelected} />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemoveFavorite(animal.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle>{animal.name}</CardTitle>
                          <Badge variant="outline">{animal.type}</Badge>
                        </div>
                        <p className="text-muted-foreground">{animal.breed} • {animal.age}</p>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        {/* AI Compatibility Bar */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">AI Compatibility</span>
                            <span className="font-semibold">{matchScore}%</span>
                          </div>
                          <Progress value={matchScore} className="h-2" />
                        </div>

                        <div className="flex items-center text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {animal.location}
                        </div>
                        <div className="flex items-center text-muted-foreground text-sm">
                          <Calendar className="h-4 w-4 mr-2" />
                          Added {animal.addedDate}
                        </div>
                        <Button asChild className="w-full">
                          <Link to={`/animal/${animal.id}`}>
                            View Details <ArrowRight className="h-4 w-4 ml-2" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {selectedForComparison.length > 0 && (
                <Card className="border-primary/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{selectedForComparison.length} selected for comparison</p>
                        <p className="text-sm text-muted-foreground">Switch to Compare tab to see detailed analysis</p>
                      </div>
                      <Button onClick={() => setSelectedForComparison([])}>
                        Clear Selection
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* AI Recommendations */}
            <TabsContent value="ai-recommendations" className="space-y-6">
              <Card className="bg-muted/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    AI-Powered Smart Recommendations
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Based on your favorites, our AI suggests these perfect matches
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {getAIRecommendations().map((rec, idx) => (
                    <Card key={idx} className="bg-card">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-lg">{rec.name}</h4>
                              <Badge variant="outline">{rec.type}</Badge>
                              <Badge variant="secondary" className="text-xs">
                                <Star className="h-3 w-3 mr-1 fill-current" />
                                {rec.matchScore}%
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {rec.breed} • {rec.age}
                            </p>
                            <div className="flex items-start gap-2 text-sm">
                              <Zap className="h-4 w-4 mt-0.5" />
                              <p className="text-muted-foreground">{rec.reason}</p>
                            </div>
                          </div>
                          <Button asChild variant="default">
                            <Link to="/adopt">View</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Your Preference Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Most Preferred</p>
                      <p className="text-xl font-bold">Dogs</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Age Range</p>
                      <p className="text-xl font-bold">1-3 years</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Preferred Location</p>
                      <p className="text-xl font-bold">Mumbai</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Comparison Tool */}
            <TabsContent value="comparison" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GitCompare className="h-5 w-5" />
                    Compare Your Favorites
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Select up to 3 pets from your favorites to compare side-by-side
                  </p>
                </CardHeader>
                <CardContent>
                  {getComparisonData().length === 0 ? (
                    <div className="text-center py-12">
                      <GitCompare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        No pets selected for comparison. Go to "My Favorites" and select pets to compare.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-3">Attribute</th>
                            {getComparisonData().map(animal => (
                              <th key={animal?.id} className="text-left p-3">{animal?.name}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b">
                            <td className="p-3 font-medium">Type</td>
                            {getComparisonData().map(animal => (
                              <td key={animal?.id} className="p-3">{animal?.type}</td>
                            ))}
                          </tr>
                          <tr className="border-b">
                            <td className="p-3 font-medium">Breed</td>
                            {getComparisonData().map(animal => (
                              <td key={animal?.id} className="p-3">{animal?.breed}</td>
                            ))}
                          </tr>
                          <tr className="border-b">
                            <td className="p-3 font-medium">Age</td>
                            {getComparisonData().map(animal => (
                              <td key={animal?.id} className="p-3">{animal?.age}</td>
                            ))}
                          </tr>
                          <tr className="border-b">
                            <td className="p-3 font-medium">Location</td>
                            {getComparisonData().map(animal => (
                              <td key={animal?.id} className="p-3">{animal?.location}</td>
                            ))}
                          </tr>
                          <tr className="border-b">
                            <td className="p-3 font-medium">AI Match Score</td>
                            {getComparisonData().map(animal => (
                              <td key={animal?.id} className="p-3">
                                <Badge variant="secondary" className="text-xs">
                                  {calculateAIMatchScore(animal)}%
                                </Badge>
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="p-3 font-medium">Actions</td>
                            {getComparisonData().map(animal => (
                              <td key={animal?.id} className="p-3">
                                <Button asChild size="sm">
                                  <Link to={`/animal/${animal?.id}`}>View Details</Link>
                                </Button>
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Adoption Readiness Checker */}
            <TabsContent value="readiness" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Adoption Readiness Checklist
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Assess if you're ready to adopt your perfect companion
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={adoptionReadiness.hasExperience}
                        onCheckedChange={(checked) => 
                          setAdoptionReadiness(prev => ({ ...prev, hasExperience: checked as boolean }))
                        }
                      />
                      <Label className="cursor-pointer">
                        I have experience with pets or have researched pet care thoroughly
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={adoptionReadiness.hasTime}
                        onCheckedChange={(checked) => 
                          setAdoptionReadiness(prev => ({ ...prev, hasTime: checked as boolean }))
                        }
                      />
                      <Label className="cursor-pointer">
                        I can commit 2-3 hours daily for pet care, exercise, and bonding
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={adoptionReadiness.hasSpace}
                        onCheckedChange={(checked) => 
                          setAdoptionReadiness(prev => ({ ...prev, hasSpace: checked as boolean }))
                        }
                      />
                      <Label className="cursor-pointer">
                        I have adequate space for a pet (appropriate for the size/breed)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={adoptionReadiness.hasFinances}
                        onCheckedChange={(checked) => 
                          setAdoptionReadiness(prev => ({ ...prev, hasFinances: checked as boolean }))
                        }
                      />
                      <Label className="cursor-pointer">
                        I can afford ongoing costs (food, vet care, supplies, emergencies)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={adoptionReadiness.familyAgreed}
                        onCheckedChange={(checked) => 
                          setAdoptionReadiness(prev => ({ ...prev, familyAgreed: checked as boolean }))
                        }
                      />
                      <Label className="cursor-pointer">
                        All family members/roommates agree and are ready for a pet
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={adoptionReadiness.researched}
                        onCheckedChange={(checked) => 
                          setAdoptionReadiness(prev => ({ ...prev, researched: checked as boolean }))
                        }
                      />
                      <Label className="cursor-pointer">
                        I've researched breed-specific needs and long-term commitment (10-15+ years)
                      </Label>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold">Your Readiness Score</h4>
                      <Badge variant={calculateReadinessScore() >= 80 ? "default" : calculateReadinessScore() >= 50 ? "secondary" : "destructive"}>
                        {calculateReadinessScore()}%
                      </Badge>
                    </div>
                    <Progress value={calculateReadinessScore()} className="h-3" />
                    <p className="text-sm text-muted-foreground">
                      {calculateReadinessScore() >= 80 
                        ? "🎉 Excellent! You're well-prepared to adopt. Consider scheduling visits with your favorite pets!" 
                        : calculateReadinessScore() >= 50
                        ? "📚 You're on the right track! Review the unchecked items and prepare accordingly."
                        : "⚠️ Take time to prepare before adoption. Talk to the AI Advisor for guidance!"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Helpful Resources
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Essential guides and tools for pet adoption
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* First-Time Pet Owner Guide */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <FileText className="h-4 w-4 mr-2" />
                        First-Time Pet Owner Guide
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          First-Time Pet Owner Guide
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <div>
                            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                              Before You Adopt
                            </h3>
                            <ul className="space-y-2 text-sm text-muted-foreground ml-7">
                              <li>• Research different breeds and their temperaments</li>
                              <li>• Assess your living space and lifestyle compatibility</li>
                              <li>• Budget for initial and ongoing costs (food, vet, supplies)</li>
                              <li>• Pet-proof your home (remove toxic plants, secure cables)</li>
                              <li>• Find a reputable veterinarian in your area</li>
                              <li>• Arrange pet insurance or emergency fund</li>
                            </ul>
                          </div>
                          <Separator />
                          <div>
                            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 text-blue-600" />
                              Essential Supplies Checklist
                            </h3>
                            <div className="grid md:grid-cols-2 gap-4 ml-7">
                              <div>
                                <p className="font-medium text-sm mb-1">For Dogs:</p>
                                <ul className="space-y-1 text-sm text-muted-foreground">
                                  <li>• Collar, leash, ID tag</li>
                                  <li>• Food and water bowls</li>
                                  <li>• Dog food (recommended by vet)</li>
                                  <li>• Crate or dog bed</li>
                                  <li>• Toys and chew items</li>
                                  <li>• Grooming supplies</li>
                                  <li>• Waste bags and holder</li>
                                </ul>
                              </div>
                              <div>
                                <p className="font-medium text-sm mb-1">For Cats:</p>
                                <ul className="space-y-1 text-sm text-muted-foreground">
                                  <li>• Collar with ID tag</li>
                                  <li>• Litter box and litter</li>
                                  <li>• Food and water bowls</li>
                                  <li>• Cat food (age-appropriate)</li>
                                  <li>• Scratching post</li>
                                  <li>• Cat carrier</li>
                                  <li>• Toys and climbing tree</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                          <Separator />
                          <div>
                            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 text-orange-600" />
                              First Week at Home
                            </h3>
                            <ul className="space-y-2 text-sm text-muted-foreground ml-7">
                              <li>• Give your pet time to adjust - be patient</li>
                              <li>• Establish a routine for feeding, walks, and playtime</li>
                              <li>• Schedule a vet checkup within the first week</li>
                              <li>• Start basic training with positive reinforcement</li>
                              <li>• Introduce family members gradually</li>
                              <li>• Keep initial outings short and positive</li>
                              <li>• Monitor eating, drinking, and bathroom habits</li>
                            </ul>
                          </div>
                          <Separator />
                          <div>
                            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 text-purple-600" />
                              Long-Term Care Tips
                            </h3>
                            <ul className="space-y-2 text-sm text-muted-foreground ml-7">
                              <li>• Annual vet checkups and vaccinations</li>
                              <li>• Regular exercise (daily walks for dogs)</li>
                              <li>• Mental stimulation through play and training</li>
                              <li>• Proper nutrition based on age and health</li>
                              <li>• Regular grooming and dental care</li>
                              <li>• Socialization with people and other animals</li>
                              <li>• Monitor for signs of illness or behavior changes</li>
                              <li>• Consider spaying/neutering if not already done</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {/* Pet Care Cost Calculator */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <Calculator className="h-4 w-4 mr-2" />
                        Pet Care Cost Calculator
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Calculator className="h-5 w-5" />
                          Pet Care Cost Calculator
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Pet Type</Label>
                            <select 
                              className="w-full p-2 border rounded-md"
                              value={costCalculator.petType}
                              onChange={(e) => setCostCalculator(prev => ({ ...prev, petType: e.target.value }))}
                            >
                              <option value="Dog">Dog</option>
                              <option value="Cat">Cat</option>
                              <option value="Rabbit">Rabbit</option>
                              <option value="Bird">Bird</option>
                            </select>
                          </div>

                          {costCalculator.petType === "Dog" && (
                            <div className="space-y-2">
                              <Label>Pet Size</Label>
                              <select 
                                className="w-full p-2 border rounded-md"
                                value={costCalculator.petSize}
                                onChange={(e) => setCostCalculator(prev => ({ ...prev, petSize: e.target.value }))}
                              >
                                <option value="Small">Small (up to 20 lbs)</option>
                                <option value="Medium">Medium (20-50 lbs)</option>
                                <option value="Large">Large (50+ lbs)</option>
                              </select>
                            </div>
                          )}

                          <div className="space-y-2">
                            <Label>Pet Age</Label>
                            <select 
                              className="w-full p-2 border rounded-md"
                              value={costCalculator.petAge}
                              onChange={(e) => setCostCalculator(prev => ({ ...prev, petAge: e.target.value }))}
                            >
                              <option value="Puppy/Kitten">Puppy/Kitten (under 1 year)</option>
                              <option value="Adult">Adult (1-7 years)</option>
                              <option value="Senior">Senior (7+ years)</option>
                            </select>
                          </div>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                          <h3 className="font-semibold text-lg">Estimated Costs</h3>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-muted rounded-lg">
                              <p className="text-sm text-muted-foreground mb-1">Initial Costs</p>
                              <p className="text-2xl font-bold">₹{calculatePetCosts().initialCost.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Adoption, supplies, initial vet
                              </p>
                            </div>
                            <div className="p-4 bg-muted rounded-lg">
                              <p className="text-sm text-muted-foreground mb-1">Monthly Costs</p>
                              <p className="text-2xl font-bold">₹{calculatePetCosts().monthlyCost.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Food, supplies, routine care
                              </p>
                            </div>
                            <div className="p-4 bg-muted rounded-lg">
                              <p className="text-sm text-muted-foreground mb-1">Annual Costs</p>
                              <p className="text-2xl font-bold">₹{calculatePetCosts().annualCost.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Monthly × 12
                              </p>
                            </div>
                            <div className="p-4 bg-primary text-primary-foreground rounded-lg">
                              <p className="text-sm opacity-90 mb-1">First Year Total</p>
                              <p className="text-2xl font-bold">₹{calculatePetCosts().firstYearTotal.toLocaleString()}</p>
                              <p className="text-xs opacity-80 mt-1">
                                Initial + Annual
                              </p>
                            </div>
                          </div>

                          <div className="bg-muted/50 p-4 rounded-lg">
                            <h4 className="font-medium text-sm mb-2">What's Included:</h4>
                            <ul className="text-xs text-muted-foreground space-y-1">
                              <li>• Food and treats</li>
                              <li>• Routine veterinary care (checkups, vaccinations)</li>
                              <li>• Supplies (bowls, toys, bedding, grooming)</li>
                              <li>• Preventive care (flea/tick, heartworm)</li>
                              <li>• Basic training or behavior support</li>
                            </ul>
                            <p className="text-xs text-muted-foreground mt-3 italic">
                              Note: Emergency medical expenses, specialized training, and boarding are not included in these estimates.
                            </p>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {/* More Resources - New Addition */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="default" className="w-full justify-start">
                        <Sparkles className="h-4 w-4 mr-2" />
                        Explore More Resources
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Sparkles className="h-5 w-5" />
                          Additional Pet Care Resources
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          {/* Pet Training Guide */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <Target className="h-5 w-5 text-blue-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Pet Training Basics</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Essential training commands and techniques for dogs and cats
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Basic commands (sit, stay, come)</li>
                                    <li>• Positive reinforcement methods</li>
                                    <li>• Housebreaking tips</li>
                                    <li>• Crate training guide</li>
                                    <li>• Addressing common behaviors</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Health & Wellness */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <Heart className="h-5 w-5 text-red-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Health & Wellness</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Keep your pet healthy and happy with preventive care
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Vaccination schedules</li>
                                    <li>• Parasite prevention</li>
                                    <li>• Dental care importance</li>
                                    <li>• Signs of common illnesses</li>
                                    <li>• When to visit the vet</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Pet Nutrition */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <Zap className="h-5 w-5 text-orange-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Nutrition Guide</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Proper nutrition for optimal health and energy
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Age-appropriate diets</li>
                                    <li>• Portion control guidelines</li>
                                    <li>• Toxic foods to avoid</li>
                                    <li>• Treats and supplements</li>
                                    <li>• Special dietary needs</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Behavior Tips */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <Brain className="h-5 w-5 text-purple-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Behavior Insights</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Understanding and managing pet behavior
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Body language signals</li>
                                    <li>• Anxiety and stress management</li>
                                    <li>• Socialization techniques</li>
                                    <li>• Separation anxiety solutions</li>
                                    <li>• Aggression prevention</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Emergency Preparedness */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Emergency Prep</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Be prepared for emergencies and natural disasters
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Emergency kit essentials</li>
                                    <li>• First aid basics</li>
                                    <li>• Evacuation planning</li>
                                    <li>• Important documents to keep</li>
                                    <li>• Emergency contact list</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Breed-Specific Care */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <Star className="h-5 w-5 text-yellow-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Breed-Specific Care</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Tailored guidance for different breeds and types
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Breed temperament traits</li>
                                    <li>• Exercise requirements</li>
                                    <li>• Grooming needs by breed</li>
                                    <li>• Common health concerns</li>
                                    <li>• Size and space considerations</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Adoption Process Guide */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <FileText className="h-5 w-5 text-indigo-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Adoption Process</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Step-by-step guide to adopting your new pet
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Application requirements</li>
                                    <li>• Home visit preparation</li>
                                    <li>• Interview questions to expect</li>
                                    <li>• Adoption fees explained</li>
                                    <li>• Post-adoption support</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Pet-Proofing Guide */}
                          <Card>
                            <CardContent className="p-4 space-y-2">
                              <div className="flex items-start gap-3">
                                <Target className="h-5 w-5 text-teal-600 mt-0.5" />
                                <div className="flex-1">
                                  <h4 className="font-semibold mb-1">Pet-Proofing Home</h4>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Make your home safe and welcoming for pets
                                  </p>
                                  <ul className="text-xs space-y-1 text-muted-foreground">
                                    <li>• Room-by-room safety checks</li>
                                    <li>• Toxic plants and substances</li>
                                    <li>• Secure dangerous items</li>
                                    <li>• Create safe spaces</li>
                                    <li>• Outdoor safety measures</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        <Separator />

                        <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                          <h4 className="font-semibold flex items-center gap-2">
                            <BookOpen className="h-4 w-4" />
                            Need More Help?
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            Our AI Adoption Advisor can provide personalized guidance on any topic. Visit the "AI Advisor" tab to chat with our intelligent assistant about your specific questions and concerns!
                          </p>
                          <Button asChild variant="outline" className="w-full">
                            <Link to="/adopt">Browse More Pets for Adoption</Link>
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </TabsContent>

            {/* AI Advisor Chatbot */}
            <TabsContent value="ai-advisor" className="space-y-6">
              <Card>
                <CardHeader className="bg-muted/30">
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    AI Adoption Advisor
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Get personalized advice and answers to your adoption questions
                  </p>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-96 p-4">
                    <div className="space-y-4">
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] rounded-lg p-3 ${
                            msg.role === 'user' 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-muted'
                          }`}>
                            {msg.role === 'assistant' && (
                              <div className="flex items-center gap-2 mb-2">
                                <Brain className="h-4 w-4" />
                                <span className="text-xs font-semibold">AI Advisor</span>
                              </div>
                            )}
                            <p className="text-sm">{msg.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <Separator />
                  <div className="p-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Ask anything about adoption, pet care, or your favorites..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAIChatSend()}
                      />
                      <Button onClick={handleAIChatSend}>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setChatInput("Which pet from my favorites would you recommend?");
                          setTimeout(handleAIChatSend, 100);
                        }}
                      >
                        Recommend a pet
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setChatInput("What are the costs of pet ownership?");
                          setTimeout(handleAIChatSend, 100);
                        }}
                      >
                        Pet costs
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setChatInput("How do I know if I'm ready to adopt?");
                          setTimeout(handleAIChatSend, 100);
                        }}
                      >
                        Am I ready?
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          <Card className="text-center p-12">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
            <p className="text-muted-foreground mb-4">
              Start browsing animals and add them to your favorites!
            </p>
            <Button asChild>
              <Link to="/adopt">Browse Animals</Link>
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;