import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CheckCircle, Home } from "lucide-react";

interface PaymentConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: {
    amount: string;
    transactionId: string;
    upiReference: string;
  } | null;
}

export default function PaymentConfirmationModal({ 
  isOpen, 
  onClose, 
  transaction 
}: PaymentConfirmationModalProps) {
  if (!transaction) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm w-full mx-4 text-center rounded-2xl" data-testid="modal-payment-confirmation">
        <div className="w-20 h-20 bg-success rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="text-white text-3xl" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Payment Successful!</h2>
        <div className="space-y-2 mb-6">
          <div className="text-lg">
            Amount: <span className="font-bold text-success" data-testid="text-payment-amount">₹{parseFloat(transaction.amount).toLocaleString()}</span>
          </div>
          <div className="text-sm text-gray-600">
            Transaction ID: <span data-testid="text-transaction-id">{transaction.transactionId}</span>
          </div>
          <div className="text-sm text-gray-600">
            UPI Reference: <span data-testid="text-upi-reference">{transaction.upiReference}</span>
          </div>
        </div>
        <Button 
          onClick={onClose}
          className="w-full bg-primary text-white p-4 rounded-xl font-semibold"
          data-testid="button-back-to-dashboard"
        >
          <Home className="mr-2 w-4 h-4" />
          Back to Dashboard
        </Button>
      </DialogContent>
    </Dialog>
  );
}
