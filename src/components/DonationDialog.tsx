import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface DonationDialogProps {
  target?: {
    id: string;
    name: string;
  };
  children?: React.ReactNode;
}

const donationAmounts = [500, 1000, 2000, 5000];

export function DonationDialog({ target, children }: DonationDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const handleDonate = async () => {
    if (!amount && !customAmount) {
      setError("Please select or enter an amount");
      return;
    }

    const donationAmount = customAmount ? parseFloat(customAmount) : amount;

    if (donationAmount < 10) {
      setError("Minimum donation amount is ₹10");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: donationAmount * 100, // Convert to paise
          targetId: target?.id,
          targetName: target?.name || 'PawRescue',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const session = await response.json();

      if (session.url) {
        window.location.href = session.url;
      }
    } catch (err) {
      console.error('Error:', err);
      toast({
        title: "Donation Failed",
        description: "Failed to process donation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || <Button variant="outline">Donate</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Donate to {target?.name || 'PawRescue'}</DialogTitle>
          <DialogDescription>
            Your contribution will help us continue our mission.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <RadioGroup
            value={amount?.toString() || ""}
            onValueChange={(value) => {
              setAmount(parseInt(value));
              setCustomAmount("");
              setError("");
            }}
          >
            <div className="grid grid-cols-2 gap-4">
              {donationAmounts.map((amt) => (
                <div key={amt} className="flex items-center space-x-2">
                  <RadioGroupItem value={amt.toString()} id={`amt-${amt}`} />
                  <Label htmlFor={`amt-${amt}`}>₹{amt.toLocaleString()}</Label>
                </div>
              ))}
            </div>
          </RadioGroup>

          <div className="pt-2">
            <div className="flex items-center space-x-2">
              <div className="grid flex-1 gap-2">
                <Label htmlFor="custom-amount">Custom Amount (₹)</Label>
                <Input
                  id="custom-amount"
                  type="number"
                  placeholder="Enter amount"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setAmount(null);
                    setError("");
                  }}
                  min="10"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <DialogFooter className="pt-4">
            <Button
              onClick={handleDonate}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Donate ₹${(customAmount || amount)?.toLocaleString()}`
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}