import { useState, useEffect } from "react";
import { 
  Bell, 
  Lock, 
  User, 
  Shield, 
  Palette, 
  Globe, 
  Download,
  Save,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";

const Settings = () => {
  const { data: session, isPending, refetch } = useSession();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    pushNotifications: true,
    smsAlerts: false,
    adoptionMatches: true,
    rescueUpdates: true,
    newsletter: false,
    marketingEmails: false,
    // new sound settings
    notificationSound: 'beep',
    customSoundUrl: ''
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: "public",
    showActivity: true,
    showAdoptedPets: true,
    contactInfo: "verified_users",
    dataCollection: true
  });

  const [appearance, setAppearance] = useState({
    theme: "system",
    language: "en",
    timezone: "Asia/Kolkata",
    emailFrequency: "daily"
  });

  const { theme, setTheme } = useTheme();

  // Load saved settings on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // First try server-side saved settings (if authenticated)
        const token = localStorage.getItem('bearer_token');
        if (token) {
          const resp = await fetch('/api/notification-settings', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (resp.ok) {
            const serverSettings = await resp.json();
            if (mounted && serverSettings) setNotifications(prev => ({ ...prev, ...serverSettings }));
          }
        }

        // Then fall back to localStorage if present
        const n = localStorage.getItem('settings_notifications');
        const p = localStorage.getItem('settings_privacy');
        const a = localStorage.getItem('settings_appearance');
        if (n) setNotifications(JSON.parse(n));
        if (p) setPrivacy(JSON.parse(p));
        if (a) {
          const parsed = JSON.parse(a);
          setAppearance(parsed);
          // Apply saved language
          if (parsed.language) {
            i18n.changeLanguage(parsed.language);
          }
        }
      } catch (e) {
        console.error('Error loading settings:', e);
      }
    })();
    return () => { mounted = false };
  }, []);

  // Persist changes in real-time
  useEffect(() => {
    localStorage.setItem('settings_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('settings_privacy', JSON.stringify(privacy));
  }, [privacy]);

  useEffect(() => {
    localStorage.setItem('settings_appearance', JSON.stringify(appearance));
  }, [appearance]);

  const handleNotificationChange = (key: string, value: boolean) => {
    const newState = { ...notifications, [key]: value };
    setNotifications(newState);
    toast.success(`Notification preference updated`);

    // Persist to server if possible
    (async () => {
      try {
        // If enabling push notifications, request permission from the browser
        if (key === 'pushNotifications' && value && typeof window !== 'undefined' && 'Notification' in window) {
          try {
            if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
              await Notification.requestPermission();
            }
          } catch (e) {
            // ignore permission errors
          }
        }
        const token = localStorage.getItem('bearer_token');
        if (!token) return;
        await fetch('/api/notification-settings', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newState)
        });
      } catch (e) {
        console.error('Failed to save notification settings:', e);
      }
    })();
  };

  const handleSoundChange = (value: string) => {
    const newState = { ...notifications, notificationSound: value };
    setNotifications(newState);
    toast.success('Notification sound updated');

    (async () => {
      try {
        const token = localStorage.getItem('bearer_token');
        if (!token) return;
        await fetch('/api/notification-settings', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newState)
        });
      } catch (e) {
        console.error('Failed to save notification sound setting:', e);
      }
    })();
  };

  const handleCustomUrlChange = (value: string) => {
    const newState = { ...notifications, customSoundUrl: value };
    setNotifications(newState);
    toast.success('Custom notification URL updated');

    (async () => {
      try {
        const token = localStorage.getItem('bearer_token');
        if (!token) return;
        await fetch('/api/notification-settings', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newState)
        });
      } catch (e) {
        console.error('Failed to save custom sound URL:', e);
      }
    })();
  };

  const handlePrivacyChange = (key: string, value: string | boolean) => {
    setPrivacy(prev => ({ ...prev, [key]: value }));
    toast.success(`Privacy setting updated`);
  };

  const handleAppearanceChange = (key: string, value: string) => {
    setAppearance(prev => ({ ...prev, [key]: value }));
    if (key === 'theme') {
      setTheme(value as any);
      toast.success(`Theme changed to ${value}`);
    } else if (key === 'language') {
      i18n.changeLanguage(value);
      localStorage.setItem('app_language', value);
      toast.success(`Language changed to ${value === 'en' ? 'English' : value === 'hi' ? 'हिंदी (Hindi)' : value === 'es' ? 'Español' : 'Français'}`);
      // Reload page to apply language changes throughout
      setTimeout(() => window.location.reload(), 500);
    } else if (key === 'timezone') {
      toast.success(`Timezone updated to ${value}`);
    } else if (key === 'emailFrequency') {
      toast.success(`Email frequency updated to ${value}`);
    }
  };

  const exportData = async () => {
    try {
      // Gather all user data
      const userData = {
        profile: {
          name: session?.user?.name,
          email: session?.user?.email,
          id: session?.user?.id
        },
        settings: {
          notifications,
          privacy,
          appearance
        },
        exportDate: new Date().toISOString(),
        exportedBy: session?.user?.email
      };

      // Fetch user's favorites, calendar events from localStorage
      const favorites = localStorage.getItem('favorites');
      const calendarEvents = localStorage.getItem('calendar_events');
      
      if (favorites) {
        try {
          userData['favorites'] = JSON.parse(favorites);
        } catch {}
      }
      
      if (calendarEvents) {
        try {
          userData['calendarEvents'] = JSON.parse(calendarEvents);
        } catch {}
      }

      // Create downloadable JSON file
      const dataStr = JSON.stringify(userData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pawrescue-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success("Your data has been exported successfully!");
    } catch (error) {
      console.error('Export error:', error);
      toast.error("Failed to export data");
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-secondary/5 via-background to-primary/5">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 animate-fade-in-up">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{t('settings.title')}</h1>
          <p className="text-lg text-muted-foreground">
            {t('settings.subtitle')}
          </p>
        </div>

        <Tabs defaultValue="account" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="account">{t('settings.account')}</TabsTrigger>
            <TabsTrigger value="notifications">{t('settings.notifications')}</TabsTrigger>
            <TabsTrigger value="privacy">{t('settings.privacy')}</TabsTrigger>
            <TabsTrigger value="appearance">{t('settings.appearance')}</TabsTrigger>
          </TabsList>

          {/* Account Settings */}
          <TabsContent value="account" className="space-y-6">
            <Card className="card-warm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <AccountEditor session={session} onSaved={async (updatedUser: any) => {
                  // Persist updated user in localStorage mock and try server update
                  try {
                    // Update server if authenticated
                    const token = localStorage.getItem('bearer_token');
                    if (token) {
                      await fetch('/api/app-users', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify(updatedUser)
                      });
                    }
                  } catch (e) {
                    console.error('Failed to save profile to server:', e);
                  }

                  // Save locally and refresh session
                  localStorage.setItem('mock_user', JSON.stringify(updatedUser));
                  await refetch();
                }} />
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    To update your account information, please contact support or manage your account through the authentication provider.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="card-warm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Download className="h-5 w-5 mr-2" />
                  Data Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2">Export Your Data</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Download a copy of all your data including profile information, 
                    favorites, calendar events, and activity history.
                  </p>
                  <Button onClick={exportData} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    {t('settings.export')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications" className="space-y-6">
            <Card className="card-warm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="h-5 w-5 mr-2" />
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Email Updates</h4>
                      <p className="text-sm text-muted-foreground">Receive important updates via email</p>
                    </div>
                    <Switch
                      checked={notifications.emailUpdates}
                      onCheckedChange={(value) => handleNotificationChange('emailUpdates', value)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Push Notifications</h4>
                      <p className="text-sm text-muted-foreground">Get instant notifications on your device</p>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(value) => handleNotificationChange('pushNotifications', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">SMS Alerts</h4>
                      <p className="text-sm text-muted-foreground">Emergency alerts via text message</p>
                    </div>
                    <Switch
                      checked={notifications.smsAlerts}
                      onCheckedChange={(value) => handleNotificationChange('smsAlerts', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Adoption Matches</h4>
                      <p className="text-sm text-muted-foreground">Notify when pets match your preferences</p>
                    </div>
                    <Switch
                      checked={notifications.adoptionMatches}
                      onCheckedChange={(value) => handleNotificationChange('adoptionMatches', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Rescue Updates</h4>
                      <p className="text-sm text-muted-foreground">Updates on animals you reported</p>
                    </div>
                    <Switch
                      checked={notifications.rescueUpdates}
                      onCheckedChange={(value) => handleNotificationChange('rescueUpdates', value)}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Newsletter</h4>
                      <p className="text-sm text-muted-foreground">Monthly success stories and updates</p>
                    </div>
                    <Switch
                      checked={notifications.newsletter}
                      onCheckedChange={(value) => handleNotificationChange('newsletter', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Marketing Emails</h4>
                      <p className="text-sm text-muted-foreground">Promotional content and partnerships</p>
                    </div>
                    <Switch
                      checked={notifications.marketingEmails}
                      onCheckedChange={(value) => handleNotificationChange('marketingEmails', value)}
                    />
                  </div>
                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Notification Sound</h4>
                      <p className="text-sm text-muted-foreground">Choose the sound played with browser notifications</p>
                    </div>
                    <div className="w-56">
                      <Select value={(notifications as any).notificationSound} onValueChange={(value) => handleSoundChange(value)}>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beep">Beep (default)</SelectItem>
                          <SelectItem value="chime">Chime</SelectItem>
                          <SelectItem value="custom">Custom URL</SelectItem>
                        </SelectContent>
                      </Select>
                      {(notifications as any).notificationSound === 'custom' && (
                        <div className="mt-2">
                          <Input placeholder="https://example.com/sound.mp3" value={(notifications as any).customSoundUrl || ''} onChange={(e) => handleCustomUrlChange((e.target as HTMLInputElement).value)} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    ✅ All notification preferences are saved automatically and stored locally on your device.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Settings */}
          <TabsContent value="privacy" className="space-y-6">
            <Card className="card-warm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Privacy & Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Profile Visibility</h4>
                      <p className="text-sm text-muted-foreground">Who can see your profile</p>
                    </div>
                    <Select
                      value={privacy.profileVisibility}
                      onValueChange={(value) => handlePrivacyChange('profileVisibility', value)}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="verified">Verified Users</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Show Activity</h4>
                      <p className="text-sm text-muted-foreground">Display your rescue and adoption activity</p>
                    </div>
                    <Switch
                      checked={privacy.showActivity}
                      onCheckedChange={(value) => handlePrivacyChange('showActivity', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Show Adopted Pets</h4>
                      <p className="text-sm text-muted-foreground">Display pets you've adopted</p>
                    </div>
                    <Switch
                      checked={privacy.showAdoptedPets}
                      onCheckedChange={(value) => handlePrivacyChange('showAdoptedPets', value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Contact Information</h4>
                      <p className="text-sm text-muted-foreground">Who can see your contact details</p>
                    </div>
                    <Select
                      value={privacy.contactInfo}
                      onValueChange={(value) => handlePrivacyChange('contactInfo', value)}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="verified_users">Verified Users</SelectItem>
                        <SelectItem value="shelters_only">Shelters Only</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Data Collection</h4>
                      <p className="text-sm text-muted-foreground">Allow analytics for improving the platform</p>
                    </div>
                    <Switch
                      checked={privacy.dataCollection}
                      onCheckedChange={(value) => handlePrivacyChange('dataCollection', value)}
                    />
                  </div>
                </div>
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    ✅ All privacy settings are saved automatically and stored locally on your device.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance */}
          <TabsContent value="appearance" className="space-y-6">
            <Card className="card-warm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Palette className="h-5 w-5 mr-2" />
                  Appearance & Language
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>{t('settings.theme')}</Label>
                    <Select
                      value={appearance.theme}
                      onValueChange={(value) => handleAppearanceChange('theme', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>{t('settings.language')}</Label>
                    <Select
                      value={appearance.language}
                      onValueChange={(value) => handleAppearanceChange('language', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                        <SelectItem value="es">Español (Spanish)</SelectItem>
                        <SelectItem value="fr">Français (French)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>{t('settings.timezone')}</Label>
                    <Select
                      value={appearance.timezone}
                      onValueChange={(value) => handleAppearanceChange('timezone', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Asia/Kolkata">IST (India)</SelectItem>
                        <SelectItem value="America/New_York">EST (New York)</SelectItem>
                        <SelectItem value="America/Chicago">CST (Chicago)</SelectItem>
                        <SelectItem value="America/Denver">MST (Denver)</SelectItem>
                        <SelectItem value="America/Los_Angeles">PST (Los Angeles)</SelectItem>
                        <SelectItem value="Europe/London">GMT (London)</SelectItem>
                        <SelectItem value="Europe/Paris">CET (Paris)</SelectItem>
                        <SelectItem value="Asia/Tokyo">JST (Tokyo)</SelectItem>
                        <SelectItem value="Australia/Sydney">AEST (Sydney)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Email Frequency</Label>
                    <Select
                      value={appearance.emailFrequency}
                      onValueChange={(value) => handleAppearanceChange('emailFrequency', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="instant">Instant</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    ✅ All appearance settings are saved automatically and stored locally on your device.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

  // Small inline AccountEditor component to allow editing account fields
  const AccountEditor = ({ session, onSaved }: { session: any; onSaved: (u: any) => Promise<void> | void }) => {
    const initial = session?.user || (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('mock_user') || 'null') : null) || { name: '', email: '', id: '' };
    const [form, setForm] = useState({ name: initial.name || '', email: initial.email || '', id: initial.id || '' });
    const [saving, setSaving] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
      setSaving(true);
      try {
        const updated = { ...form };
        // ensure id exists
        if (!updated.id) updated.id = `local-${Math.random().toString(36).slice(2,9)}`;
        await onSaved(updated);
      } catch (e) {
        console.error('Failed to save account', e);
      } finally {
        setSaving(false);
      }
    };

    return (
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" name="name" value={form.name} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="userId">User ID</Label>
          <Input id="userId" name="id" value={form.id} onChange={handleChange} />
        </div>
        <div className="flex items-end md:items-center gap-2">
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
          <Button variant="ghost" onClick={() => {
            const initial2 = session?.user || (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('mock_user') || 'null') : null) || { name: '', email: '', id: '' };
            setForm({ name: initial2.name || '', email: initial2.email || '', id: initial2.id || '' });
          }}>Reset</Button>
        </div>
      </div>
    );
  };

export default Settings;