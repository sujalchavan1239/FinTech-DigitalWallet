import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Paper, TextField, Button, Typography, Box, Alert, Card, CardContent
} from '@mui/material';
import { toast } from 'react-toastify';
import { createOrder, topUpWallet } from '../services/api';

const TopUp = () => {
  const [amount, setAmount] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCreateOrder = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    setError('');
    try {
      const response = await createOrder({ amount: parseFloat(amount) });
      setOrderId(response.orderId);
      toast.info('Order created! Complete payment below.');
    } catch (err) {
      setError('Failed to create order. Please try again.');
    }
  };

  const handlePayment = async () => {
    // Mock Razorpay payment
    const mockPaymentId = 'pay_' + Math.random().toString(36).substring(7);
    const mockSignature = 'sig_' + Math.random().toString(36).substring(7);

    try {
      await topUpWallet({
        amount: parseFloat(amount),
        razorpayOrderId: orderId,
        razorpayPaymentId: mockPaymentId,
        razorpaySignature: mockSignature
      });
      toast.success(`₹${amount} added to your wallet!`);
      navigate('/dashboard');
    } catch (err) {
      setError('Payment verification failed. Please try again.');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Top Up Wallet
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {!orderId ? (
          <Box>
            <TextField
              fullWidth
              label="Amount (₹)"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              margin="normal"
              required
            />
            <Button
              fullWidth
              variant="contained"
              onClick={handleCreateOrder}
              sx={{ mt: 2 }}
            >
              Create Order
            </Button>
          </Box>
        ) : (
          <Box>
            <Card sx={{ mb: 2, bgcolor: '#f5f5f5' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Payment Details
                </Typography>
                <Typography>Amount: ₹{amount}</Typography>
                <Typography>Order ID: {orderId}</Typography>
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  (This is a demo. Click "Pay Now" to simulate payment)
                </Typography>
              </CardContent>
            </Card>
            <Button
              fullWidth
              variant="contained"
              color="success"
              onClick={handlePayment}
            >
              Pay Now
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate('/dashboard')}
              sx={{ mt: 1 }}
            >
              Cancel
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default TopUp;
