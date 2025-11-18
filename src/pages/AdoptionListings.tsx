import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Filter, Heart, MapPin, Info, Plus, Bell, Building, DollarSign, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { useFavorites } from "@/hooks/useFavorites";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

interface Animal {
  id: number;
  name: string;
  type: string;
  breed: string;
  age: string;
  size: string;
  location: string;
  description: string;
  image: string;
  shelterId?: number;
}

const AdoptionListings = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    type: "all",
    size: "all",
    age: "all",
    location: "all"
  });
  const { addToFavorites, isFavorite } = useFavorites();
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [shelters] = useState([
    { id: 1, name: "Paws & Love Shelter", location: "Delhi" },
    { id: 2, name: "Happy Tails Rescue", location: "Gurgaon" },
    { id: 3, name: "Furry Friends", location: "Noida" }
  ]);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const handleAdoptClick = (petId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/adopt/${petId}`);
  };

  const handleSetAlerts = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toast({
      title: "Alerts Set Up",
      description: "You'll be notified when new pets matching your preferences are available.",
      variant: "default",
    });
  };

  const handleContactShelters = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate("/contact-shelters");
  };

  const handleDonateClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate("/donate");
  };

  const PetServices = () => (
    <div className="mt-12">
      <h2 className="text-2xl font-bold mb-6">Pet Services</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <Bell className="h-8 w-8 mb-2 text-primary" />
            <CardTitle>Set Adoption Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Get notified when new pets matching your preferences are available.
            </p>
            <Button 
              className="w-full"
              onClick={handleSetAlerts}
            >
              <Bell className="h-4 w-4 mr-2" />
              Set Up Alerts
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Building className="h-8 w-8 mb-2 text-primary" />
            <CardTitle>Contact Shelters</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Reach out to local shelters to learn more about their adoption process.
            </p>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={handleContactShelters}
            >
              <Phone className="h-4 w-4 mr-2" />
              Contact Now
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Heart className="h-8 w-8 mb-2 text-primary" />
            <CardTitle>Donate to Help</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Support our mission to help animals find their forever homes.
            </p>
            <Button 
              variant="secondary" 
              className="w-full"
              onClick={handleDonateClick}
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Donate Now
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const mockAnimals: Animal[] = [
           {
    id: 1,
    name: "Buddy",
    type: "dog",
    breed: "Golden Retriever",
    age: "2 years",
    size: "large",
    location: "Delhi",
    description: "Friendly and playful golden retriever looking for a loving home. Great with kids and other pets.",
    image: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Z29sZGVuJTIwcmV0cmlldmVyfGVufDB8fDB8fHww",
    shelterId: 1
  },
          {
            id: 2,
            name: "Bruno",
            type: "dog",
            breed: "Indian Pariah",
            age: "1.5 years",
            size: "medium",
            location: "Delhi",
            description: "Friendly and energetic street dog looking for a loving home. Great with kids and other pets.",
            image: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
            shelterId: 1
          },
          {
            id: 3,
            name: "Milo",
            type: "cat",
            breed: "Bombay Cat",
            age: "8 months",
            size: "small",
            location: "Gurgaon",
            description: "Playful and affectionate black cat. Loves cuddles and playing with toys.",
            image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
            shelterId: 2
          },
          {
            id: 4,
            name: "Rex",
            type: "dog",
            breed: "Rajapalayam",
            age: "2 years",
            size: "large",
            location: "Noida",
            description: "Loyal and protective Indian breed dog. Needs an active family.",
            image: "https://images.unsplash.com/photo-1583511655826-05700d52f4a9?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
            shelterId: 3
          },
          {
            id: 5,
            name: "Luna",
            type: "cat",
            breed: "Himalayan",
            age: "1 year",
            size: "small",
            location: "Faridabad",
            description: "Gentle and calm cat with beautiful blue eyes. Loves sunny spots and gentle pets.",
            image: "https://images.unsplash.com/photo-1517331156700-3c241d2b4dac?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
            shelterId: 1
          },
          {
            id: 6,
            name: "Rocky",
            type: "dog",
            breed: "Mudhol Hound",
            age: "3 years",
            size: "large",
            location: "Ghaziabad",
            description: "Athletic and intelligent Indian breed. Needs regular exercise and training.",
            image: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
            shelterId: 2
          }
        ];

        setAnimals(mockAnimals);
      } catch (error) {
        console.error("Error fetching animals:", error);
        toast({
          title: "Error",
          description: "Failed to load animals. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnimals();
  }, []);

  const handleFavoriteClick = (animal: Animal, e: React.MouseEvent) => {
    e.stopPropagation();
    addToFavorites({
      id: animal.id.toString(),
      name: animal.name,
      type: animal.type,
      breed: animal.breed,
      age: animal.age,
      location: animal.location,
      image: animal.image
    });
    
    toast({
      title: isFavorite(animal.id.toString()) ? "Removed from favorites" : "Added to favorites",
      description: `${animal.name} has been ${isFavorite(animal.id.toString()) ? "removed from" : "added to"} your favorites.`,
    });
  };

  const filteredAnimals = animals.filter(animal => {
    const matchesSearch = animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         animal.breed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filters.type === "all" || animal.type === filters.type;
    const matchesSize = filters.size === "all" || animal.size === filters.size;
    const matchesLocation = filters.location === "all" || 
                          animal.location.toLowerCase().includes(filters.location.toLowerCase());
    
    return matchesSearch && matchesType && matchesSize && matchesLocation;
  });

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src = '/placeholder-pet.png';
  };

  if (loading) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-4 space-y-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Find Your Perfect Companion
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse through our loving animals waiting for their forever homes.
          </p>
        </div>

        <div className="bg-card rounded-lg p-4 md:p-6 mb-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or breed..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="md:hidden">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4 mr-2" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </Button>
            </div>

            <div className={`${showFilters ? 'block' : 'hidden'} md:block col-span-1 md:col-span-3`}>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Select 
                  value={filters.type} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
                >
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

                <Select 
                  value={filters.size} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, size: value }))}
                >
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

                <Select 
                  value={filters.location} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="delhi">Delhi</SelectItem>
                    <SelectItem value="gurgaon">Gurgaon</SelectItem>
                    <SelectItem value="noida">Noida</SelectItem>
                    <SelectItem value="faridabad">Faridabad</SelectItem>
                    <SelectItem value="ghaziabad">Ghaziabad</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredAnimals.length > 0 ? (
            filteredAnimals.map((animal) => (
              <Card key={animal.id} className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
                <div className="relative aspect-square">
                  <img
                    src={animal.image}
                    alt={animal.name}
                    className="w-full h-full object-cover"
                    onError={handleImageError}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleFavoriteClick(animal, e)}
                    className="absolute top-2 right-2 z-10 h-10 w-10 rounded-full bg-white/80 hover:bg-white"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        isFavorite(animal.id.toString()) ? 'fill-red-500 text-red-500' : 'text-gray-400'
                      }`}
                    />
                  </Button>
                </div>
                <CardContent className="p-4 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xl font-semibold">{animal.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {animal.breed} • {animal.age}
                      </p>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {animal.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                    {animal.description}
                  </p>
                  <div className="flex items-center text-sm text-muted-foreground mb-4">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{animal.location}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" className="flex-1">
                      <Link to={`/animal/${animal.id}`}>
                        <Info className="h-4 w-4 mr-2" />
                        Details
                      </Link>
                    </Button>
                    <Button 
                      className="flex-1" 
                      onClick={(e) => handleAdoptClick(animal.id.toString(), e)}
                    >
                      <Heart className="h-4 w-4 mr-2" />
                      Adopt
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-1">No animals found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter to find what you're looking for.
              </p>
            </div>
          )}
        </div>

        <PetServices />
      </div>
    </div>
  );
};

export default AdoptionListings;