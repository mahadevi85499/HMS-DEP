import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ServiceRequest } from "@shared/drizzle-schema";

interface ServiceAlertProps {
  request: ServiceRequest;
}

export default function ServiceAlert({ request }: ServiceAlertProps) {
  const [timeLeft, setTimeLeft] = useState(30);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Complete service request mutation
  const completeRequestMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/service-requests/${request.id}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to complete request");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
      toast({
        title: "Request completed",
        description: `${getRequestDisplay(request.requestType)} request for Table ${request.tableNumber} has been marked as done.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark request as done. Please try again.",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          completeRequestMutation.mutate();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleDone = () => {
    completeRequestMutation.mutate();
  };

  const getRequestDisplay = (requestType: string): string => {
    switch (requestType) {
      case "staff":
        return "Staff Call";
      case "water":
        return "Water";
      case "hot-water":
        return "Hot Water";
      case "cleaning":
        return "Cleaning";
      default:
        return requestType;
    }
  };

  const getBorderColor = (requestType: string): string => {
    switch (requestType) {
      case "staff":
        return "border-accent-orange";
      case "water":
      case "hot-water":
        return "border-blue-500";
      case "cleaning":
        return "border-green-500";
      default:
        return "border-warning-yellow";
    }
  };

  const getIconColor = (requestType: string): string => {
    switch (requestType) {
      case "staff":
        return "bg-accent-orange";
      case "water":
      case "hot-water":
        return "bg-blue-500";
      case "cleaning":
        return "bg-green-500";
      default:
        return "bg-warning-yellow";
    }
  };

    return (
      <Card className={`bg-secondary-dark ${getBorderColor(request.requestType)}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 ${getIconColor(request.requestType)} rounded-full flex items-center justify-center`}>
                <span className="font-bold text-white">{request.tableNumber}</span>
              </div>
              <div>
                <h3 className="font-bold">Table {request.tableNumber}</h3>
                <p className="font-medium text-warning-yellow">
                  Needs {getRequestDisplay(request.requestType)}
                </p>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning-yellow">{timeLeft}</div>
              <div className="text-xs text-gray-400">seconds</div>
            </div>
          </div>
          
          <Button 
            className="w-full bg-success-green hover:bg-green-600 text-white font-semibold py-2"
            onClick={handleDone}
            disabled={completeRequestMutation.isPending}
          >
            {completeRequestMutation.isPending ? "Completing..." : "Mark as Done"}
          </Button>
        </CardContent>
      </Card>
    );
}
