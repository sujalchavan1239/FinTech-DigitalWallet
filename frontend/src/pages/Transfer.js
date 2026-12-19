import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Paper, TextField, Button, Typography, Box, Alert, Dialog,
  DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { toast } from 'react-toastify';
import { getWallet, transferMoney } from '../services/api';

const Transfer = () => {
  const [formData, setFormData] = useState({
    receiverEmail: '',
    amount: '',
    description: ''
  });
  const [wallet, setWallet] = useState(null);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadWallet();
  }, []);

  const loadWallet = async () => {
    try {
      const data = await getWallet();
      setWallet(data);
    } catch (err) {
      console.error('Error loading wallet:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.receiverEmail || !formData.amount) {
      setError('Please fill in all required fields');
      return;
    }
    if (parseFloat(formData.amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }
    if (wallet && parseFloat(formData.amount) > wallet.balance) {
      setError('Insufficient balance');
      return;
    }
    setError('');
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setConfirmOpen(false);
    try {
      await transferMoney({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      toast.success('Transfer successful!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed. Please try again.');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Transfer Money
        </Typography>
        {wallet && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Available Balance: ₹{wallet.balance.toLocaleString('en-IN')}
          </Alert>
        )}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Receiver Email"
            name="receiverEmail"
            type="email"
            value={formData.receiverEmail}
            onChange={handleChange}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Amount (₹)"
            name="amount"
            type="number"
            value={formData.amount}
            onChange={handleChange}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Description (Optional)"
            name="description"
            multiline
            rows={3}
            value={formData.description}
            onChange={handleChange}
            margin="normal"
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 2 }}
          >
            Transfer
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
      </Paper>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm Transfer</DialogTitle>
        <DialogContent>
          <Typography>Transfer ₹{formData.amount} to {formData.receiverEmail}?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirm} variant="contained">Confirm</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Transfer;
