import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, Heart, MapPin, Calendar, Info, Bell, Phone, Plus, Upload, DollarSign, BookOpen, Calculator, HelpCircle, Mail, Clock, FileText, Building, Stethoscope, Scissors, Footprints, Home as HomeIcon, Store, Coffee, Hospital, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { useFavorites } from "@/hooks/useFavorites";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { DonationDialog } from '@/components/DonationDialog';
import PetReviewDialog from '@/components/PetReviewDialog';

const AdoptionListings = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    type: "all",
    size: "all",
    age: "all",
    location: "all"
  });
  const { addToFavorites, isFavorite } = useFavorites();
  const [animals, setAnimals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shelters, setShelters] = useState<any[]>([]);
  
  // Add Animal Form State
  const [addAnimalForm, setAddAnimalForm] = useState({
    name: "",
    type: "dog",
    breed: "",
    age: "",
    gender: "male",
    size: "medium",
    location: "",
    description: "",
    vaccinated: false,
    spayed: false,
    shelter: "",
    contactEmail: "",
    contactPhone: ""
  });

  // Cost Calculator State
  const [costCalc, setCostCalc] = useState({
    petType: "dog",
    size: "medium",
    age: "adult",
    includeInitial: true
  });
  
  const [selectedAnimalContact, setSelectedAnimalContact] = useState<any>(null);
  const [showContactDialog, setShowContactDialog] = useState(false);

  // Fetch real pets from database
  useEffect(() => {
    const fetchPets = async () => {
      try {
        const [petsRes, sheltersRes] = await Promise.all([
          fetch("/api/pets"),
          fetch("/api/animal-shelters")
        ]);

        const demoAnimals = [
          { id: 'demo-1', name: 'Buddy', species: 'Dog', breed: 'Labrador', age: '2 years', size: 'medium', adoptionStatus: 'Available', imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=600', description: 'Friendly, good with kids', shelterName: 'City Shelter' },
          { id: 'demo-2', name: 'Mittens', species: 'Cat', breed: 'Domestic Short Hair', age: '1 year', size: 'small', adoptionStatus: 'Available', imageUrl: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=600', description: 'Playful and affectionate', shelterName: 'Downtown Shelter' }
        ];

        if (petsRes.ok) {
          const petsData = await petsRes.json();
          const list = Array.isArray(petsData) ? petsData : (petsData || []);
          if (list.length === 0) setAnimals(demoAnimals);
          else setAnimals(list);
        } else {
          console.error('Pets fetch failed:', petsRes.status, petsRes.statusText);
          // Provide demo data so UI remains useful when unauthenticated or backend unavailable
          setAnimals(demoAnimals);
        }

        if (sheltersRes.ok) {
          const sheltersData = await sheltersRes.json();
          setShelters(Array.isArray(sheltersData) ? sheltersData : (sheltersData || []));
        } else {
          console.error('Shelters fetch failed:', sheltersRes.status, sheltersRes.statusText);
          setShelters([]);
        }
      } catch (error) {
        console.error("Error fetching pets:", error);
        toast({ 
          description: "Failed to load pets. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPets();
  }, []);

  const handleSaveToFavorites = (animal: any) => {
    addToFavorites({
      id: animal.id,
      name: animal.name,
      type: animal.species,
      breed: animal.breed,
      age: animal.age,
      location: animal.location || animal.shelterName,
      image: animal.imageUrl || "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400",
      addedDate: new Date().toISOString().split('T')[0]
    });
    toast({ description: `${animal.name} saved to favorites!` });
  };

  const handleSetAdoptionAlert = () => {
    toast({ 
      description: "Adoption alert set! We'll notify you when matching pets are available.",
      duration: 3000 
    });
  };

  const handleContactShelters = () => {
    toast({ 
      description: "Contacting shelters in your area. Check your messages for responses.",
      duration: 3000 
    });
  };

  const handleAddAnimal = () => {
    if (!addAnimalForm.name || !addAnimalForm.breed || !addAnimalForm.location) {
      toast({ 
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    
    toast({ 
      description: `${addAnimalForm.name} has been submitted for review! We'll notify you once approved.`,
      duration: 4000 
    });
    
    // Reset form
    setAddAnimalForm({
      name: "",
      type: "dog",
      breed: "",
      age: "",
      gender: "male",
      size: "medium",
      location: "",
      description: "",
      vaccinated: false,
      spayed: false,
      shelter: "",
      contactEmail: "",
      contactPhone: ""
    });
  };

  const calculatePetCosts = () => {
    let initial = 0;
    let monthly = 0;
    let yearly = 0;

    if (costCalc.petType === "dog") {
      monthly = costCalc.size === "small" ? 3000 : costCalc.size === "medium" ? 4500 : 6000;
      yearly = costCalc.size === "small" ? 15000 : costCalc.size === "medium" ? 25000 : 35000;
      initial = costCalc.includeInitial ? (costCalc.age === "puppy" ? 15000 : 10000) : 0;
    } else if (costCalc.petType === "cat") {
      monthly = 2500;
      yearly = 12000;
      initial = costCalc.includeInitial ? (costCalc.age === "kitten" ? 10000 : 7000) : 0;
    } else {
      monthly = 1500;
      yearly = 8000;
      initial = costCalc.includeInitial ? 5000 : 0;
    }

    return { initial, monthly, yearly, firstYear: initial + (monthly * 12) };
  };

  const handleContactShelter = (animal: any) => {
    // Find shelter info
    const shelter = shelters.find(s => s.id === animal.shelterId);
    setSelectedAnimalContact({
      ...animal,
      shelterPhone: shelter?.phone || animal.shelterPhone,
      shelterEmail: shelter?.email || animal.shelterEmail,
      shelterAddress: shelter?.address || animal.shelterAddress,
      shelter: shelter?.name || animal.shelterName
    });
    setShowContactDialog(true);
  };

  const handleScheduleVisit = (animal: any) => {
    const shelter = shelters.find(s => s.id === animal.shelterId);
    toast({ 
      description: `Visit request sent to ${shelter?.name || animal.shelterName}! They will contact you soon to confirm.`,
      duration: 4000 
    });
  };

  const filteredAnimals = animals.filter(animal => {
    const matchesSearch = animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         animal.breed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filters.type === "all" || animal.species.toLowerCase() === filters.type;
    const matchesSize = filters.size === "all" || animal.size.toLowerCase() === filters.size;
    
    return matchesSearch && matchesType && matchesSize;
  });

  const getEnergyColor = (energy: string) => {
    switch (energy?.toLowerCase()) {
      case 'high': return 'bg-urgent text-urgent-foreground';
      case 'medium': return 'bg-primary text-primary-foreground';
      case 'low': return 'bg-accent text-accent-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleShareFavorites = () => {
    const shareText = `Check out my favorite pets for adoption:\n${animals.slice(0, 3).map(f => `• ${f.name} - ${f.species}`).join('\n')}`;
    
    if (navigator.share && navigator.canShare) {
      navigator.share({ title: "My Favorite Pets", text: shareText }).catch(() => {
        navigator.clipboard.writeText(shareText);
        toast({ description: "Favorites list copied to clipboard!" });
      });
    } else {
      navigator.clipboard.writeText(shareText);
      toast({ description: "Favorites list copied to clipboard!" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl">
        {/* Header with Add Animal Button */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Find Your Perfect Companion
            </h1>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="btn-hope">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Animal
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Animal for Adoption</DialogTitle>
                  <DialogDescription>
                    Submit an animal that needs a loving home. All submissions are reviewed before listing.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Animal Name *</Label>
                      <Input 
                        placeholder="e.g., Buddy"
                        value={addAnimalForm.name}
                        onChange={(e) => setAddAnimalForm({...addAnimalForm, name: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label>Type *</Label>
                      <Select value={addAnimalForm.type} onValueChange={(value) => setAddAnimalForm({...addAnimalForm, type: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dog">Dog</SelectItem>
                          <SelectItem value="cat">Cat</SelectItem>
                          <SelectItem value="bird">Bird</SelectItem>
                          <SelectItem value="rabbit">Rabbit</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Breed *</Label>
                      <Input 
                        placeholder="e.g., Golden Retriever Mix"
                        value={addAnimalForm.breed}
                        onChange={(e) => setAddAnimalForm({...addAnimalForm, breed: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label>Age</Label>
                      <Input 
                        placeholder="e.g., 2 years, 6 months"
                        value={addAnimalForm.age}
                        onChange={(e) => setAddAnimalForm({...addAnimalForm, age: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <Label>Gender</Label>
                      <Select value={addAnimalForm.gender} onValueChange={(value) => setAddAnimalForm({...addAnimalForm, gender: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Size</Label>
                      <Select value={addAnimalForm.size} onValueChange={(value) => setAddAnimalForm({...addAnimalForm, size: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Small</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Location *</Label>
                      <Input 
                        placeholder="City, State"
                        value={addAnimalForm.location}
                        onChange={(e) => setAddAnimalForm({...addAnimalForm, location: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Shelter/Organization Name</Label>
                    <Input 
                      placeholder="Your shelter or organization"
                      value={addAnimalForm.shelter}
                      onChange={(e) => setAddAnimalForm({...addAnimalForm, shelter: e.target.value})}
                    />
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Textarea 
                      placeholder="Tell us about this animal's personality, behavior, and needs..."
                      value={addAnimalForm.description}
                      onChange={(e) => setAddAnimalForm({...addAnimalForm, description: e.target.value})}
                      rows={4}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Contact Email</Label>
                      <Input 
                        type="email"
                        placeholder="contact@shelter.org"
                        value={addAnimalForm.contactEmail}
                        onChange={(e) => setAddAnimalForm({...addAnimalForm, contactEmail: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label>Contact Phone</Label>
                      <Input 
                        placeholder="+91 98765 43210"
                        value={addAnimalForm.contactPhone}
                        onChange={(e) => setAddAnimalForm({...addAnimalForm, contactPhone: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={addAnimalForm.vaccinated}
                        onCheckedChange={(checked) => setAddAnimalForm({...addAnimalForm, vaccinated: checked as boolean})}
                      />
                      <Label className="cursor-pointer">Vaccinated</Label>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={addAnimalForm.spayed}
                        onCheckedChange={(checked) => setAddAnimalForm({...addAnimalForm, spayed: checked as boolean})}
                      />
                      <Label className="cursor-pointer">Spayed/Neutered</Label>
                    </div>
                  </div>

                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">Upload animal photos</p>
                    <Button variant="outline" size="sm">
                      Choose Files
                    </Button>
                  </div>

                  <Button onClick={handleAddAnimal} className="w-full btn-hope">
                    Submit for Review
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse through our loving animals waiting for their forever homes in Delhi NCR. 
            Each pet has been health-checked and is ready for adoption.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-card rounded-lg p-6 mb-8 shadow-md">
          <div className="grid md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or breed..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Animal Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="dog">Dogs</SelectItem>
                <SelectItem value="cat">Cats</SelectItem>
                <SelectItem value="bird">Birds</SelectItem>
                <SelectItem value="rabbit">Rabbits</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.size} onValueChange={(value) => setFilters(prev => ({ ...prev, size: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sizes</SelectItem>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectContent>
            </Select>

            <Button className="btn-trust" onClick={() => toast({ description: "Filters applied" }) }>
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            Showing {filteredAnimals.length} animals available for adoption in Delhi NCR
          </p>
        </div>

        {/* Animals Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnimals.map((animal) => {
            const shelter = shelters.find(s => s.id === animal.shelterId);
            return (
              <Card key={animal.id} className="card-warm group cursor-pointer overflow-hidden">
                <div className="relative">
                  <img
                    src={animal.imageUrl || "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400"}
                    alt={animal.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400";
                    }}
                  />
                  <div className="absolute top-3 right-3">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="bg-white/90 backdrop-blur-sm" 
                      onClick={() => handleSaveToFavorites(animal)}
                    >
                      <Heart className={`h-4 w-4 ${isFavorite(animal.id) ? 'fill-red-500 text-red-500' : ''}`} />
                    </Button>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <Badge className="status-available">{animal.adoptionStatus || 'Available'}</Badge>
                  </div>
                </div>

                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">{animal.name}</CardTitle>
                    <Badge variant="outline">{animal.gender}</Badge>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Info className="h-4 w-4 mr-1" />
                    {animal.breed} • {animal.age}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {animal.description || `A lovely ${animal.species} looking for a forever home.`}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {animal.healthStatus && (
                      <Badge variant="outline" className="bg-accent text-accent-foreground">
                        {animal.healthStatus}
                      </Badge>
                    )}
                    {animal.vaccinationStatus === 'vaccinated' && (
                      <Badge variant="outline" className="bg-accent text-accent-foreground">
                        Vaccinated
                      </Badge>
                    )}
                    {animal.neutered && (
                      <Badge variant="outline" className="bg-secondary text-secondary-foreground">
                        Neutered
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="line-clamp-1">{animal.location || shelter?.city || 'Delhi NCR'}</span>
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Building className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="line-clamp-1">{shelter?.name || animal.shelterName || 'Local Shelter'}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 border-t">
                    <div className="flex gap-2 mb-2">
                      <DonationDialog target={{ id: animal.id, name: animal.name }} />
                      <PetReviewDialog petId={animal.id} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <Button size="sm" variant="outline" onClick={() => handleContactShelter(animal)}>
                        <Phone className="h-4 w-4 mr-1" />
                        Contact
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleScheduleVisit(animal)}>
                        <Calendar className="h-4 w-4 mr-1" />
                        Visit
                      </Button>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="w-full" 
                      onClick={() => handleSaveToFavorites(animal)}
                    >
                      <Heart className={`h-4 w-4 mr-2 ${isFavorite(animal.id) ? 'fill-red-500 text-red-500' : ''}`} />
                      {isFavorite(animal.id) ? 'Saved' : 'Save to Favorites'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredAnimals.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🐾</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No animals found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or check back later for new additions.
            </p>
            <Button onClick={() => {
              setSearchTerm("");
              setFilters({ type: "all", size: "all", age: "all", location: "all" });
            }}>
              Clear Filters
            </Button>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 text-center bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-foreground mb-4">
            Can't find the right match?
          </h3>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Register your preferences and we'll notify you when a perfect companion becomes available. 
            You can also check with our partner shelters directly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="btn-trust">
                  <Bell className="h-4 w-4 mr-2" />
                  Set Adoption Alerts
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Set Adoption Alerts</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label>Preferred Animal Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dog">Dogs</SelectItem>
                        <SelectItem value="cat">Cats</SelectItem>
                        <SelectItem value="bird">Birds</SelectItem>
                        <SelectItem value="rabbit">Rabbits</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Size Preference</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Small</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="large">Large</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Location Radius</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select radius" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 km</SelectItem>
                        <SelectItem value="15">15 km</SelectItem>
                        <SelectItem value="50">50 km</SelectItem>
                        <SelectItem value="100">100 km</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleSetAdoptionAlert} className="w-full btn-trust">
                    Activate Alerts
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Phone className="h-4 w-4 mr-2" />
                  Contact Shelters
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Contact Local Shelters</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="text-sm text-muted-foreground mb-4">
                    Send a message to shelters in your area about your adoption preferences.
                  </div>
                  <div>
                    <Label>Your Message</Label>
                    <textarea 
                      className="w-full mt-1 p-3 border rounded-md resize-none h-24"
                      placeholder="Hi, I'm looking to adopt a pet and would love to know what animals you have available..."
                    />
                  </div>
                  <Button onClick={handleContactShelters} className="w-full btn-hope">
                    Send to Local Shelters
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Helpful Resources Section */}
        <div className="mt-16 space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground mb-2">Helpful Resources</h2>
            <p className="text-muted-foreground">Everything you need to know about pet adoption and care</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* First-Time Pet Owner Guide */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>First-Time Pet Owner Guide</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      Comprehensive guide covering everything from preparation to bringing your pet home and beyond.
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    First-Time Pet Owner Guide
                  </DialogTitle>
                </DialogHeader>
                <Tabs defaultValue="before" className="mt-4">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="before">Before Adoption</TabsTrigger>
                    <TabsTrigger value="first-days">First Days</TabsTrigger>
                    <TabsTrigger value="ongoing">Ongoing Care</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="before" className="space-y-4 mt-4">
                    <h3 className="font-semibold text-lg">Preparing for Your New Pet</h3>
                    <div className="space-y-3">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">🏠 Home Preparation</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Pet-proof your home (remove hazards, secure cables)</li>
                          <li>Designate a sleeping area with comfortable bedding</li>
                          <li>Set up food and water stations</li>
                          <li>Create a safe space for your pet to retreat</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">🛒 Essential Supplies</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Food and water bowls</li>
                          <li>Quality pet food (ask shelter for recommendations)</li>
                          <li>Collar, leash, and ID tags</li>
                          <li>Bed and blankets</li>
                          <li>Toys and enrichment items</li>
                          <li>Grooming supplies</li>
                          <li>First aid kit</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">📋 Administrative Tasks</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Research and choose a veterinarian</li>
                          <li>Consider pet insurance options</li>
                          <li>Check local pet registration requirements</li>
                          <li>Inform your landlord (if renting)</li>
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="first-days" className="space-y-4 mt-4">
                    <h3 className="font-semibold text-lg">The First Days at Home</h3>
                    <div className="space-y-3">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">🏡 Settling In (Days 1-3)</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Keep environment calm and quiet</li>
                          <li>Maintain consistent routines</li>
                          <li>Give your pet space to explore at their pace</li>
                          <li>Start basic house rules immediately</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">🏥 First Vet Visit</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Schedule within first week</li>
                          <li>Bring adoption records and medical history</li>
                          <li>Discuss vaccination schedule</li>
                          <li>Ask about diet, behavior, and training</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">🎓 Training Basics</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Start with basic commands (sit, stay, come)</li>
                          <li>Use positive reinforcement</li>
                          <li>Be patient and consistent</li>
                          <li>Consider professional training classes</li>
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="ongoing" className="space-y-4 mt-4">
                    <h3 className="font-semibold text-lg">Long-Term Care</h3>
                    <div className="space-y-3">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">🍽️ Nutrition</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Feed high-quality, age-appropriate food</li>
                          <li>Maintain consistent feeding schedule</li>
                          <li>Monitor weight and adjust portions</li>
                          <li>Always provide fresh water</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">💪 Exercise & Mental Stimulation</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Daily walks and playtime</li>
                          <li>Interactive toys and puzzles</li>
                          <li>Socialization opportunities</li>
                          <li>Rotate toys to maintain interest</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">🏥 Health Maintenance</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Annual vet checkups</li>
                          <li>Keep vaccinations up to date</li>
                          <li>Regular parasite prevention</li>
                          <li>Dental care (brushing, dental treats)</li>
                          <li>Grooming (bathing, nail trimming, brushing)</li>
                        </ul>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>

            {/* Pet Care Cost Calculator */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Calculator className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>Pet Care Cost Calculator</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      Calculate estimated costs for adopting and caring for your future pet.
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    Pet Care Cost Calculator
                  </DialogTitle>
                  <DialogDescription>
                    Get an estimate of pet ownership costs based on your selections
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Pet Type</Label>
                      <Select value={costCalc.petType} onValueChange={(value) => setCostCalc({...costCalc, petType: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dog">Dog</SelectItem>
                          <SelectItem value="cat">Cat</SelectItem>
                          <SelectItem value="bird">Bird</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Size (for dogs)</Label>
                      <Select value={costCalc.size} onValueChange={(value) => setCostCalc({...costCalc, size: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Small</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Age</Label>
                      <Select value={costCalc.age} onValueChange={(value) => setCostCalc({...costCalc, age: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="puppy">Puppy/Kitten</SelectItem>
                          <SelectItem value="adult">Adult</SelectItem>
                          <SelectItem value="senior">Senior</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-3 pt-8">
                      <Checkbox 
                        checked={costCalc.includeInitial}
                        onCheckedChange={(checked) => setCostCalc({...costCalc, includeInitial: checked as boolean})}
                      />
                      <Label className="cursor-pointer">Include initial costs</Label>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Estimated Costs
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {costCalc.includeInitial && (
                        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                          <p className="text-sm text-muted-foreground mb-1">Initial Setup</p>
                          <p className="text-2xl font-bold text-primary break-words">₹{calculatePetCosts().initial}</p>
                          <p className="text-xs text-muted-foreground mt-1">One-time costs</p>
                        </div>
                      )}
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Monthly</p>
                        <p className="text-2xl font-bold break-words">₹{calculatePetCosts().monthly}</p>
                        <p className="text-xs text-muted-foreground mt-1">Food, supplies, etc.</p>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Annual</p>
                        <p className="text-2xl font-bold break-words">₹{calculatePetCosts().yearly}</p>
                        <p className="text-xs text-muted-foreground mt-1">Vet care, vaccines</p>
                      </div>
                      <div className="p-4 bg-accent/20 rounded-lg border border-accent/40">
                        <p className="text-sm text-muted-foreground mb-1">First Year Total</p>
                        <p className="text-2xl font-bold text-accent-foreground break-words">₹{calculatePetCosts().firstYear}</p>
                        <p className="text-xs text-muted-foreground mt-1">Including all costs</p>
                      </div>
                    </div>

                    <div className="p-4 bg-muted/30 rounded-lg">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <HelpCircle className="h-4 w-4" />
                        What's Included?
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-muted-foreground">
                        <ul className="list-disc list-inside space-y-1">
                          <li>Food & treats</li>
                          <li>Routine vet visits</li>
                          <li>Vaccinations</li>
                        </ul>
                        <ul className="list-disc list-inside space-y-1">
                          <li>Flea/tick prevention</li>
                          <li>Grooming supplies</li>
                          <li>Toys & accessories</li>
                        </ul>
                      </div>
                      <p className="text-xs text-muted-foreground mt-3">
                        Note: Costs may vary based on location, pet's health, and lifestyle. Emergency medical costs not included.
                      </p>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Discover Pet Services Section */}
        <div className="mt-20 space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground mb-2">Discover Pet Services</h2>
            <p className="text-muted-foreground text-lg">Everything your pet needs in one place</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Grooming */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-primary/10 rounded-full">
                        <Scissors className="h-8 w-8 text-primary" />
                      </div>
                      <CardTitle className="text-lg">Pet Grooming</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      Professional grooming services for your pet
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Scissors className="h-5 w-5" />
                    Pet Grooming Services
                  </DialogTitle>
                  <DialogDescription>
                    Find professional groomers near you
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "Red Paws Pet Spa & Shop", location: "Hauz Khas Village, New Delhi-110016", phone: "+91-9999883253", services: "Professional grooming, Styling, Pet spa, Accessories", price: "₹800 - ₹2,500" },
                    { name: "Woofly - Doorstep Grooming", location: "Delhi, Noida, Gurgaon (At-home service)", phone: "+91-9811059206", services: "At-home grooming, Spa bath, Haircut, Dental spray", price: "₹650 - ₹999" },
                    { name: "Zigly Pet Care", location: "Multiple locations - Delhi NCR", phone: "+91-08071936810", services: "Full grooming, Spa, Professional styling", price: "₹700 - ₹2,000" }
                  ].map((groomer, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{groomer.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {groomer.location}
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              {groomer.phone}
                            </p>
                            <p><span className="font-medium">Services:</span> {groomer.services}</p>
                            <p><span className="font-medium">Price Range:</span> {groomer.price}</p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-trust">
                          <Phone className="h-4 w-4 mr-2" />
                          Call
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Walking */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-accent/10 rounded-full">
                        <Footprints className="h-8 w-8 text-accent" />
                      </div>
                      <CardTitle className="text-lg">Dog Walking</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      Reliable dog walking services
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Footprints className="h-5 w-5" />
                    Dog Walking Services
                  </DialogTitle>
                  <DialogDescription>
                    Professional dog walkers in your area
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "Happy Paws Walkers", location: "Mumbai", phone: "+91 98765 00011", services: "30min, 1hr walks, Group walks", price: "₹200 - ₹500 per walk" },
                    { name: "Waggin' Tails Service", location: "Delhi", phone: "+91 98765 00012", services: "Individual & group walks, Pet sitting", price: "₹250 - ₹600 per walk" },
                    { name: "Trail Blazers Pet Care", location: "Bangalore", phone: "+91 98765 00013", services: "Daily walks, Running partners", price: "₹180 - ₹450 per walk" }
                  ].map((walker, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{walker.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {walker.location}
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              {walker.phone}
                            </p>
                            <p><span className="font-medium">Services:</span> {walker.services}</p>
                            <p><span className="font-medium">Price:</span> {walker.price}</p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-hope">
                          <Phone className="h-4 w-4 mr-2" />
                          Book
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Boarding */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-secondary/10 rounded-full">
                        <HomeIcon className="h-8 w-8 text-secondary" />
                      </div>
                      <CardTitle className="text-lg">Pet Boarding</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      Safe boarding facilities for your pet
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <HomeIcon className="h-5 w-5" />
                    Pet Boarding Services
                  </DialogTitle>
                  <DialogDescription>
                    Trusted boarding facilities for your pet
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "Cozy Paws Boarding", location: "Mumbai, Bandra", phone: "+91 98765 00021", services: "AC rooms, Play area, 24/7 care", price: "₹800 - ₹1,500 per day" },
                    { name: "Pet Haven Resort", location: "Delhi, Gurgaon", phone: "+91 98765 00022", services: "Luxury suites, Pool, Vet on-call", price: "₹1,200 - ₹2,500 per day" },
                    { name: "Happy Tails Boarding", location: "Bangalore, Whitefield", phone: "+91 98765 00023", services: "Spacious kennels, Training, Grooming", price: "₹700 - ₹1,800 per day" }
                  ].map((boarding, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{boarding.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {boarding.location}
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              {boarding.phone}
                            </p>
                            <p><span className="font-medium">Facilities:</span> {boarding.services}</p>
                            <p><span className="font-medium">Price:</span> {boarding.price}</p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-trust">
                          <Calendar className="h-4 w-4 mr-2" />
                          Reserve
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Training */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-primary/10 rounded-full">
                        <GraduationCap className="h-8 w-8 text-primary" />
                      </div>
                      <CardTitle className="text-lg">Pet Training</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      Professional training for your pet
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5" />
                    Pet Training Services
                  </DialogTitle>
                  <DialogDescription>
                    Expert trainers for obedience and behavior
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "Obedience Masters", location: "Mumbai", phone: "+91 98765 00031", services: "Basic obedience, Puppy training, Behavior modification", price: "₹5,000 - ₹15,000 per course" },
                    { name: "K9 Training Academy", location: "Delhi", phone: "+91 98765 00032", services: "Advanced training, Agility, Protection", price: "₹8,000 - ₹25,000 per course" },
                    { name: "Paws & Learn", location: "Bangalore", phone: "+91 98765 00033", services: "Positive reinforcement, Socialization, Tricks", price: "₹4,500 - ₹12,000 per course" }
                  ].map((trainer, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{trainer.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {trainer.location}
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              {trainer.phone}
                            </p>
                            <p><span className="font-medium">Programs:</span> {trainer.services}</p>
                            <p><span className="font-medium">Price:</span> {trainer.price}</p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-hope">
                          <Phone className="h-4 w-4 mr-2" />
                          Enroll
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Veterinarians */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-accent/10 rounded-full">
                        <Stethoscope className="h-8 w-8 text-accent" />
                      </div>
                      <CardTitle className="text-lg">Veterinarians</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      Qualified vets for health checkups
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5" />
                    Veterinary Clinics
                  </DialogTitle>
                  <DialogDescription>
                    Trusted veterinarians for your pet's health
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "Pet Care Veterinary Clinic", location: "Mumbai, Andheri", phone: "+91 98765 00041", services: "General checkup, Surgery, Emergency care", hours: "24/7 Emergency" },
                    { name: "Animal Health Center", location: "Delhi, Connaught Place", phone: "+91 98765 00042", services: "Vaccinations, Diagnostics, Dental care", hours: "9 AM - 9 PM" },
                    { name: "Happy Pets Veterinary", location: "Bangalore, Indiranagar", phone: "+91 98765 00043", services: "Wellness exams, Lab tests, Prescriptions", hours: "8 AM - 8 PM" }
                  ].map((vet, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{vet.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {vet.location}
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              {vet.phone}
                            </p>
                            <p><span className="font-medium">Services:</span> {vet.services}</p>
                            <p className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              {vet.hours}
                            </p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-trust">
                          <Calendar className="h-4 w-4 mr-2" />
                          Book
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Pet Stores */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-secondary/10 rounded-full">
                        <Store className="h-8 w-8 text-secondary" />
                      </div>
                      <CardTitle className="text-lg">Pet Food & Supplies</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      Quality food and accessories
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Store className="h-5 w-5" />
                    Pet Food & Supply Stores
                  </DialogTitle>
                  <DialogDescription>
                    Everything your pet needs
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "PetStreet - Indirapuram", location: "G1/580, Niti Khand 1, Indirapuram, Ghaziabad-201014", phone: "+91-8299642644", products: "Pet food, Accessories, Grooming salon, Vet clinic, Aquariums", delivery: "Same-day delivery in Noida & Ghaziabad", website: "petstreet.in" },
                    { name: "PetStreet - Noida Sector 27", location: "D R White House, Sector 27, Atta Market, Noida", phone: "+91-9899070804", products: "Pet food, Grooming, Vet clinic, Pet boutique, Pet bakery", delivery: "Same-day delivery", website: "petstreet.in" },
                    { name: "Zigly - Kailash Colony", location: "Block A, Metro Pillar 89, Kailash Colony, New Delhi-110048", phone: "+91-08071936810", products: "Pet supplies, Grooming, Vet consultation, Pet pharmacy", delivery: "24/7 stores available", website: "stores.zigly.com" },
                    { name: "Zigly - Pitampura", location: "276, Rajdhani Enclave, Pitampura, New Delhi-110034", phone: "+91-08071912477", products: "Complete pet care, Training, Pet products, Grooming", delivery: "Multiple locations", website: "stores.zigly.com" }
                  ].map((store, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{store.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 flex-shrink-0" />
                              <span className="line-clamp-2">{store.location}</span>
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4 flex-shrink-0" />
                              <a href={`tel:${store.phone}`} className="hover:underline">{store.phone}</a>
                            </p>
                            <p><span className="font-medium">Products:</span> {store.products}</p>
                            <p><span className="font-medium">Delivery:</span> {store.delivery}</p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-hope" asChild>
                          <a href={`tel:${store.phone}`}>
                            <Phone className="h-4 w-4 mr-2" />
                            Call
                          </a>
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Pet Cafes */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-primary/10 rounded-full">
                        <Coffee className="h-8 w-8 text-primary" />
                      </div>
                      <CardTitle className="text-lg">Pet-Friendly Cafes</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      Dine with your furry friend
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Coffee className="h-5 w-5" />
                    Pet-Friendly Cafes
                  </DialogTitle>
                  <DialogDescription>
                    Cafes where pets are welcome
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "Puppychino Dog Friendly Cafe", location: "119 Shahpur Jat, New Delhi-110049", phone: "+91-9643084323", features: "Dog play area, Spa, Boarding, Pet cakes, Birthday parties", timings: "11 AM - 10 PM", price: "₹1,000 for two" },
                    { name: "Bark Street Dog Cafe & Grooming", location: "Khasra 273M, Bhangel, Noida-201304", phone: "+91-9899109122", features: "Off-leash dining, Dog treats, Grooming, Pet store", timings: "12 PM - 10 PM", price: "₹700 for two" },
                    { name: "Puppychef - Pet Cafe", location: "Noida, Uttar Pradesh", phone: "+91-9876543210", features: "Pet-friendly menu, Play area, Pet treats", timings: "10 AM - 10 PM", price: "₹800 for two" }
                  ].map((cafe, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{cafe.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 flex-shrink-0" />
                              <span className="line-clamp-2">{cafe.location}</span>
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4 flex-shrink-0" />
                              <a href={`tel:${cafe.phone}`} className="hover:underline">{cafe.phone}</a>
                            </p>
                            <p><span className="font-medium">Features:</span> {cafe.features}</p>
                            <p className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              {cafe.timings}
                            </p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-hope" asChild>
                          <a href={`tel:${cafe.phone}`}>
                            <Phone className="h-4 w-4 mr-2" />
                            Call
                          </a>
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            {/* Hospitals */}
            <Dialog>
              <DialogTrigger asChild>
                <Card className="card-warm cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="p-4 bg-urgent/10 rounded-full">
                        <Hospital className="h-8 w-8 text-urgent" />
                      </div>
                      <CardTitle className="text-lg">Pet Hospitals</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground text-center">
                      24/7 emergency pet care
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Hospital className="h-5 w-5" />
                    Pet Emergency Hospitals
                  </DialogTitle>
                  <DialogDescription>
                    24/7 emergency veterinary care
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {[
                    { name: "Apollo Vets Healthcare", location: "Sector 22, Dwarka, Delhi-110077", phone: "+91-9990250011", services: "Surgery, Vaccination, Dental, Radiography, Ultrasound", hours: "9 AM - 8 PM (24/7 available)", website: "apollovetcare.com" },
                    { name: "DCC Animal Hospital", location: "Greater Kailash Part-II, New Delhi-110048", phone: "+91-9311560101", services: "Surgery, ICU, Radiography, Dentistry, Pathology, Grooming", hours: "24/7", website: "dccpets.in" },
                    { name: "MaxPetZ Veterinary Hospital", location: "Sector 50, Noida", phone: "+91-0120-4259888", services: "Emergency, Surgery, Diagnostics, Cardiology, Orthopedics", hours: "24/7", website: "maxpetz.com" },
                    { name: "Vetic Pet Clinic", location: "Sector 49, Noida-201301", phone: "+91-8071936810", services: "24/7 Emergency, OPD, Surgery, Diagnostics, Pet Pharmacy", hours: "24/7", website: "vetic.in" },
                    { name: "CGS Hospital", location: "Gurgaon, Haryana", phone: "+91-0124-4115580", services: "Emergency, Laser Surgery, Ultrasound, Boarding, Spa", hours: "24/7", website: "cgshospital.com" }
                  ].map((vet, i) => (
                    <Card key={i} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                          <h4 className="font-semibold">{vet.name}</h4>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {vet.location}
                            </p>
                            <p className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              <a href={`tel:${vet.phone}`} className="hover:underline">{vet.phone}</a>
                            </p>
                            <p><span className="font-medium">Services:</span> {vet.services}</p>
                            <p className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              {vet.hours}
                            </p>
                          </div>
                        </div>
                        <Button size="sm" className="btn-trust" asChild>
                          <a href={`tel:${vet.phone}`}>
                            <Phone className="h-4 w-4 mr-2" />
                            Call
                          </a>
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Contact Shelter Dialog */}
      <Dialog open={showContactDialog} onOpenChange={setShowContactDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact {selectedAnimalContact?.shelter}</DialogTitle>
            <DialogDescription>
              Get in touch about adopting {selectedAnimalContact?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Phone className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Phone</p>
                  <a href={`tel:${selectedAnimalContact?.shelterPhone}`} className="text-sm hover:underline">
                    {selectedAnimalContact?.shelterPhone}
                  </a>
                </div>
                <Button size="sm" asChild>
                  <a href={`tel:${selectedAnimalContact?.shelterPhone}`}>Call</a>
                </Button>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Mail className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Email</p>
                  <a href={`mailto:${selectedAnimalContact?.shelterEmail}`} className="text-sm hover:underline">
                    {selectedAnimalContact?.shelterEmail}
                  </a>
                </div>
                <Button size="sm" asChild>
                  <a href={`mailto:${selectedAnimalContact?.shelterEmail}`}>Email</a>
                </Button>
              </div>
              <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                <MapPin className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Address</p>
                  <p className="text-sm text-muted-foreground">{selectedAnimalContact?.shelterAddress}</p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdoptionListings;