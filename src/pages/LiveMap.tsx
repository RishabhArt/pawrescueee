import { useState, useEffect } from "react";
import { MapPin, Phone, Navigation, Share2, AlertTriangle, Filter, Search, Bookmark, X, BookmarkCheck, Globe, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import EnhancedMapComponent from "@/components/EnhancedMapComponent";
import { ScrollArea } from "@/components/ui/scroll-area";

// REAL NGO DATA - Same as EnhancedMapComponent
const ngoData = [
  {
    id: 1,
    position: [28.576, 77.248] as [number, number],
    lat: 28.576,
    lng: 77.248,
    name: "Friendicoes SECA",
    type: "ngo",
    address: "271 & 273, Jangpura Extension, Defence Colony, New Delhi 110024",
    phone: "+91-70277-77951",
    website: "friendicoes.org",
    services: ["Rescue & Rehabilitation", "Spay/Neuter", "Pet Adoption", "Emergency Ambulance 24/7"],
    rating: 4.5,
    hours: "24/7 Emergency, 9 AM - 6 PM Regular"
  },
  {
    id: 2,
    lat: 28.5244,
    lng: 77.1053,
    position: [28.5244, 77.1053] as [number, number],
    name: "Sanjay Gandhi Animal Care Centre",
    type: "hospital",
    address: "Raja Garden, New Delhi 110027",
    phone: "+91-9560802425",
    website: "sanjaygandhianimalcarecentre.org",
    services: ["24/7 Emergency", "ICU", "Surgery", "Veterinary Hospital"],
    rating: 4.3,
    hours: "24/7 Emergency Services"
  },
  {
    id: 3,
    lat: 28.5698,
    lng: 77.2308,
    position: [28.5698, 77.2308] as [number, number],
    name: "People For Animals Delhi",
    type: "ngo",
    address: "C-210, Defence Colony, New Delhi 110024",
    phone: "+91-11-2465-0714",
    website: "pfadelhi.org",
    services: ["Emergency Care", "Ambulance", "Treatment", "Rescue Operations"],
    rating: 4.7,
    hours: "Monday-Friday 9am-5pm, 24/7 Emergency"
  },
  {
    id: 4,
    lat: 28.5355,
    lng: 77.2773,
    position: [28.5355, 77.2773] as [number, number],
    name: "Wildlife SOS",
    type: "ngo",
    address: "Okhla, New Delhi 110025",
    phone: "+91-11-4653-9000",
    website: "wildlifesos.org",
    services: ["Wildlife Rescue", "Bear Rescue", "Elephant Care"],
    rating: 4.8,
    hours: "24/7 Emergency Response"
  },
  {
    id: 5,
    lat: 28.455631,
    lng: 76.937294,
    position: [28.455631, 76.937294] as [number, number],
    name: "Friendicoes Gurgaon Sanctuary",
    type: "shelter",
    address: "Sector 99, Garhi Harsaru, Gurgaon 122505",
    phone: "+91-7027-777-951",
    website: "friendicoes.org",
    services: ["Animal Hospital", "Sanctuary", "Pet Adoption", "Rescue Operations"],
    rating: 4.4,
    hours: "9am-6pm Mon-Sat, 10am-5pm Sun"
  },
  {
    id: 6,
    lat: 28.324394,
    lng: 77.193401,
    position: [28.324394, 77.193401] as [number, number],
    name: "SPCA Noida",
    type: "shelter",
    address: "Plot 8, Sector 94, Noida 201301",
    phone: "+91-9818085256",
    website: "spcanoida.com",
    services: ["Animal Hospital", "Rescue", "Shelter", "ABC Programs"],
    rating: 4.6,
    hours: "10am-1pm & 2pm-6pm, 24h Emergency"
  },
  {
    id: 7,
    lat: 28.5706,
    lng: 77.2334,
    position: [28.5706, 77.2334] as [number, number],
    name: "Jeevashram Animal Foundation",
    type: "hospital",
    address: "Rajokri Village, New Delhi",
    phone: "+91-11-2506-3696",
    website: "jeevashram.org",
    services: ["Veterinary Hospital", "ABC Programme", "Vaccination", "Boarding"],
    rating: 4.2,
    hours: "Contact for details"
  },
  {
    id: 8,
    lat: 28.6544,
    lng: 77.2429,
    position: [28.6544, 77.2429] as [number, number],
    name: "Digamber Jain Bird Hospital",
    type: "hospital",
    address: "Chandni Chowk, Opposite Red Fort, Delhi 110006",
    phone: "+91-11-2328-8084",
    website: "jaindirect.org/charitybirdshospital",
    services: ["Bird Hospital", "Injured Bird Treatment", "Free Service"],
    rating: 4.7,
    hours: "9am-6pm"
  },
  {
    id: 9,
    lat: 28.5536,
    lng: 77.2496,
    position: [28.5536, 77.2496] as [number, number],
    name: "Red Paws Rescue",
    type: "ngo",
    address: "29A, Hauz Khas Village, New Delhi 110016",
    phone: "+91-9958866067",
    website: "redpawsrescue.com",
    services: ["Dog Rescue", "Adoption", "Spay/Neuter", "Senior Dog Care"],
    rating: 4.5,
    hours: "Contact for details"
  },
  {
    id: 10,
    lat: 28.5304,
    lng: 77.1854,
    position: [28.5304, 77.1854] as [number, number],
    name: "PAWS Delhi",
    type: "ngo",
    address: "C9/7, Masoodpur Market, Vasant Kunj, New Delhi 110070",
    phone: "+91-11-2689-5737",
    website: "pawsindia.org",
    services: ["Rescue", "Sterilization", "Treatment", "Pet Foster Care"],
    rating: 4.4,
    hours: "10am-5pm"
  }
];

const LiveMap = () => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [userLocationInput, setUserLocationInput] = useState("");
  const [sharing, setSharing] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [searchedLocation, setSearchedLocation] = useState<any>(null);
  const [savedLocations, setSavedLocations] = useState<string[]>([]);

  // Load saved locations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('pawrescue_saved_locations');
    if (saved) {
      try {
        setSavedLocations(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading saved locations:', e);
      }
    }
  }, []);

  // Auto-get location on mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          setUserLocationInput(`${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`);
          toast.success("📍 Your location detected automatically!");
        },
        (error) => {
          console.error('Location error:', error);
        }
      );
    }
  }, []);

  const handleGetLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          setUserLocationInput(`${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`);
          toast.success("📍 Location obtained successfully!");
        },
        (error) => {
          toast.error("Unable to get location. Please enable location services or enter manually.");
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
    }
  };

  const handleManualLocationInput = () => {
    if (!userLocationInput.trim()) {
      toast.error("Please enter your location");
      return;
    }

    // Try to parse lat,lng format
    const coords = userLocationInput.split(',').map(s => parseFloat(s.trim()));
    if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
      setUserLocation({ lat: coords[0], lng: coords[1] });
      toast.success("📍 Location set successfully!");
    } else {
      toast.error("Please enter location in format: latitude, longitude (e.g., 28.6139, 77.2090)");
    }
  };

  const handleShareLocation = () => {
    if (!userLocation) {
      toast.error("Please set your location first.");
      return;
    }
    
    setSharing(true);
    const locationUrl = `https://www.google.com/maps?q=${userLocation.lat},${userLocation.lng}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My Location',
        text: 'Here is my current location',
        url: locationUrl
      }).then(() => {
        setSharing(false);
        toast.success("Location shared successfully! 🚨");
      }).catch(() => {
        navigator.clipboard.writeText(locationUrl);
        setSharing(false);
        toast.success("Location link copied to clipboard!");
      });
    } else {
      navigator.clipboard.writeText(locationUrl);
      setSharing(false);
      toast.success("Location link copied to clipboard!");
    }
  };

  const handleLocationSelect = (location: any) => {
    setSelectedLocation(location);
    setSearchedLocation(null);
    toast.success(`Selected: ${location.name}`);
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      const results = ngoData.filter(ngo => 
        ngo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ngo.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ngo.services.some((s: string) => s.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      
      if (results.length > 0) {
        setSearchedLocation(results[0]);
        setSelectedLocation(null);
        toast.success(`Found: ${results[0].name}`);
      } else {
        toast.error("No results found. Try a different search term.");
      }
    }
  };

  const handleGetDirections = () => {
    const target = searchedLocation || selectedLocation;
    
    if (!target) {
      toast.error("Please select a destination first");
      return;
    }

    if (!userLocation) {
      toast.error("Please set your current location first using 'Get My Location' or enter it manually");
      return;
    }
    
    // Create Google Maps directions URL with origin and destination
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${target.lat},${target.lng}&travelmode=driving`;
    
    // Open in new tab
    const isInIframe = window.self !== window.top;
    if (isInIframe) {
      window.parent.postMessage({ type: "OPEN_EXTERNAL_URL", data: { url: googleMapsUrl } }, "*");
    } else {
      window.open(googleMapsUrl, '_blank', 'noopener,noreferrer');
    }
    
    toast.success(`🗺️ Opening live directions in Google Maps from your location to ${target.name}!`);
  };

  const handleCall = () => {
    const target = searchedLocation || selectedLocation;
    if (!target) {
      toast.error("Please select a location first");
      return;
    }
    const phone = target.phone;
    if (phone) {
      window.location.href = `tel:${phone}`;
      toast.success(`Calling ${target.name}...`);
    } else {
      toast.error("Phone number not available");
    }
  };

  const handleSave = () => {
    const target = searchedLocation || selectedLocation;
    if (!target) {
      toast.error("Please select a location first");
      return;
    }
    
    const locationId = String(target.id);
    const newSaved = [...savedLocations];
    
    if (newSaved.includes(locationId)) {
      const index = newSaved.indexOf(locationId);
      newSaved.splice(index, 1);
      setSavedLocations(newSaved);
      localStorage.setItem('pawrescue_saved_locations', JSON.stringify(newSaved));
      toast.success(`${target.name} removed from saved locations!`);
    } else {
      newSaved.push(locationId);
      setSavedLocations(newSaved);
      localStorage.setItem('pawrescue_saved_locations', JSON.stringify(newSaved));
      toast.success(`${target.name} saved to your favorites!`);
    }
  };

  const handleShare = () => {
    const target = searchedLocation || selectedLocation;
    if (!target) {
      toast.error("Please select a location first");
      return;
    }
    
    const shareUrl = `https://www.google.com/maps?q=${target.lat},${target.lng}`;
    const shareText = `Check out ${target.name} - ${target.address}\nPhone: ${target.phone}\nWebsite: ${target.website}`;
    
    if (navigator.share) {
      navigator.share({
        title: target.name,
        text: shareText,
        url: shareUrl
      }).then(() => {
        toast.success("Shared successfully!");
      }).catch(() => {
        navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        toast.success("Location details copied to clipboard!");
      });
    } else {
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      toast.success("Location details copied to clipboard!");
    }
  };

  const isSaved = (location: any) => {
    if (!location) return false;
    const locationId = String(location.id);
    return savedLocations.includes(locationId);
  };

  const filterOptions = [
    { id: "all", label: "All Locations", color: "bg-gray-500" },
    { id: "ngo", label: "NGOs", color: "bg-blue-500" },
    { id: "shelter", label: "Shelters", color: "bg-green-500" },
    { id: "hospital", label: "Hospitals", color: "bg-red-500" }
  ];

  const filteredNGOs = ngoData.filter(ngo => 
    filterType === "all" || ngo.type === filterType
  );

  return (
    <div className="min-h-screen py-4 md:py-8 px-2 sm:px-4 lg:px-8 bg-gradient-to-br from-urgent/5 via-background to-primary/5">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-4 md:mb-6 animate-fade-in-up text-center">
          <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2">Live Map & Location Tracking</h1>
          <p className="text-sm md:text-lg text-muted-foreground">
            Find nearby NGOs, hospitals, and shelters with real-time directions
          </p>
        </div>

        {/* Search Bar with Filters */}
        <Card className="card-warm mb-4 md:mb-6">
          <CardContent className="p-3 md:p-4">
            <div className="flex flex-col gap-3 md:gap-4">
              {/* Search & Filters */}
              <div className="flex flex-col md:flex-row gap-3 md:gap-4">
                <div className="flex-1 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search NGO, hospital, or service..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="pl-10"
                    />
                  </div>
                  <Button onClick={handleSearch} className="btn-trust flex-shrink-0">
                    <Search className="h-4 w-4 md:mr-2" />
                    <span className="hidden md:inline">Search</span>
                  </Button>
                </div>
                
                {/* Filter Buttons */}
                <div className="flex gap-2 flex-wrap">
                  {filterOptions.map((option) => (
                    <Button
                      key={option.id}
                      variant={filterType === option.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilterType(option.id)}
                      className={`text-xs md:text-sm ${filterType === option.id ? option.color : ""}`}
                    >
                      <div className={`w-3 h-3 rounded-full ${option.color} mr-1 md:mr-2`} />
                      <span className="hidden sm:inline">{option.label}</span>
                      <span className="sm:hidden">{option.label.split(' ')[0]}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-4 md:space-y-6">
            {/* Location Input Card */}
            <Card className="card-warm border-2 border-primary/30">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-base md:text-lg text-primary">
                  <MapPin className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                  Your Location
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Current Location</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter lat, lng or use auto-detect"
                      value={userLocationInput}
                      onChange={(e) => setUserLocationInput(e.target.value)}
                      className="text-sm"
                    />
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={handleManualLocationInput}
                      className="flex-shrink-0"
                    >
                      Set
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Format: 28.6139, 77.2090
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1 btn-trust text-sm" 
                    onClick={handleGetLocation}
                    disabled={sharing}
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Auto-Detect
                  </Button>
                  <Button 
                    className="flex-1 btn-hope text-sm" 
                    onClick={handleShareLocation}
                    disabled={!userLocation || sharing}
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    {sharing ? "Sharing..." : "Share"}
                  </Button>
                </div>

                {userLocation && (
                  <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                    <p className="text-xs font-medium text-primary mb-1">✅ Location Set</p>
                    <p className="text-xs text-muted-foreground">
                      {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Emergency Controls */}
            <Card className="card-warm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-base md:text-lg">
                  <AlertTriangle className="h-4 w-4 md:h-5 md:w-5 mr-2 text-urgent" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xs text-muted-foreground mb-3">
                  Select a destination below, then use these actions
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    size="sm"
                    onClick={handleGetDirections}
                    disabled={!selectedLocation && !searchedLocation}
                    className="btn-trust text-xs"
                  >
                    <Navigation className="h-3 w-3 mr-1" />
                    Directions
                  </Button>
                  <Button 
                    size="sm"
                    variant="outline"
                    onClick={handleCall}
                    disabled={!selectedLocation && !searchedLocation}
                    className="text-xs"
                  >
                    <Phone className="h-3 w-3 mr-1" />
                    Call
                  </Button>
                  <Button 
                    size="sm"
                    variant={isSaved(searchedLocation || selectedLocation) ? "default" : "outline"}
                    onClick={handleSave}
                    disabled={!selectedLocation && !searchedLocation}
                    className="text-xs"
                  >
                    {isSaved(searchedLocation || selectedLocation) ? (
                      <BookmarkCheck className="h-3 w-3 mr-1" />
                    ) : (
                      <Bookmark className="h-3 w-3 mr-1" />
                    )}
                    {isSaved(searchedLocation || selectedLocation) ? "Saved" : "Save"}
                  </Button>
                  <Button 
                    size="sm"
                    variant="outline"
                    onClick={handleShare}
                    disabled={!selectedLocation && !searchedLocation}
                    className="text-xs"
                  >
                    <Share2 className="h-3 w-3 mr-1" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* NGO List */}
            <Card className="card-warm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base md:text-lg">
                  Delhi NCR - {filterType === "all" ? "All" : filterType.charAt(0).toUpperCase() + filterType.slice(1)}s ({filteredNGOs.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px] md:h-[400px] pr-4">
                  <div className="space-y-2 md:space-y-3">
                    {filteredNGOs.map((ngo) => (
                      <Card 
                        key={ngo.id} 
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          (selectedLocation?.id === ngo.id || searchedLocation?.id === ngo.id) 
                            ? 'border-primary border-2' 
                            : ''
                        }`}
                        onClick={() => handleLocationSelect(ngo)}
                      >
                        <CardContent className="p-3 md:p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-xs md:text-sm line-clamp-1">{ngo.name}</h4>
                            <Badge 
                              variant="outline" 
                              className={`text-xs flex-shrink-0 ml-2 ${
                                ngo.type === 'hospital' ? 'bg-red-500/10 text-red-500' :
                                ngo.type === 'shelter' ? 'bg-green-500/10 text-green-500' :
                                'bg-blue-500/10 text-blue-500'
                              }`}
                            >
                              {ngo.type}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2 line-clamp-1">
                            {ngo.address}
                          </p>
                          <div className="flex items-center gap-2 text-xs">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{ngo.rating}</span>
                            {isSaved(ngo) && (
                              <BookmarkCheck className="h-3 w-3 text-primary ml-auto" />
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Selected Location Details */}
            {(searchedLocation || selectedLocation) && (
              <Card className="card-warm border-primary/30">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base md:text-lg line-clamp-2">{(searchedLocation || selectedLocation).name}</CardTitle>
                    <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={() => {
                      setSearchedLocation(null);
                      setSelectedLocation(null);
                    }}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 md:space-y-4">
                  {/* Quick Info */}
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground text-xs line-clamp-2">
                        {(searchedLocation || selectedLocation).address}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground flex-shrink-0" />
                      <a 
                        href={`tel:${(searchedLocation || selectedLocation).phone}`}
                        className="text-muted-foreground hover:text-primary text-xs"
                      >
                        {(searchedLocation || selectedLocation).phone}
                      </a>
                    </div>
                    {(searchedLocation || selectedLocation).website && (
                      <div className="flex items-center gap-2">
                        <Globe className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground flex-shrink-0" />
                        <a 
                          href={`https://${(searchedLocation || selectedLocation).website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary text-xs truncate"
                        >
                          {(searchedLocation || selectedLocation).website}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Star className="h-3 w-3 md:h-4 md:w-4 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                      <span className="text-muted-foreground text-xs">
                        Rating: {(searchedLocation || selectedLocation).rating}/5
                      </span>
                    </div>
                  </div>

                  {/* Services */}
                  <div>
                    <h4 className="font-semibold text-xs md:text-sm mb-2">Services:</h4>
                    <div className="flex flex-wrap gap-1">
                      {(searchedLocation || selectedLocation).services.map((service: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {!userLocation && (
                    <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                      <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                        ⚠️ Set your location above to get directions
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Map */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <Card className="card-warm">
              <CardContent className="p-0">
                <EnhancedMapComponent 
                  height="500px" 
                  className="w-full rounded-lg" 
                  onLocationSelect={handleLocationSelect}
                  searchTerm={searchTerm}
                  filterType={filterType}
                  searchedLocation={searchedLocation}
                  showDirections={false}
                />
              </CardContent>
            </Card>

            {/* Map Legend */}
            <Card className="card-warm">
              <CardContent className="p-3 md:p-4">
                <div className="flex items-center justify-around text-xs flex-wrap gap-3 md:gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span>Shelters</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span>NGOs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span>Hospitals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                    <span>Your Location</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="card-warm bg-primary/5">
              <CardContent className="p-3 md:p-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2 text-sm md:text-base">
                  <MapPin className="h-4 w-4 text-primary" />
                  How to Use Live Map
                </h3>
                <ul className="text-xs md:text-sm space-y-1 text-muted-foreground list-disc list-inside">
                  <li><strong>Step 1:</strong> Set your current location (auto-detect or enter manually)</li>
                  <li><strong>Step 2:</strong> Click on any NGO/shelter/hospital on the map or list</li>
                  <li><strong>Step 3:</strong> Click "Directions" to open Google Maps with live navigation</li>
                  <li>Save your favorite locations for quick access later</li>
                  <li>Share locations with friends via messaging or social media</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMap;