import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Card, CardContent, Typography, Button, Box,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip
} from '@mui/material';
import { AccountBalanceWallet, SwapHoriz, Add, History } from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { getWallet, getTransactionHistory } from '../services/api';

const Dashboard = () => {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const walletData = await getWallet();
      setWallet(walletData);
      const txData = await getTransactionHistory();
      setTransactions(txData.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'TOP_UP': return 'success';
      case 'TRANSFER': return 'warning';
      case 'WITHDRAWAL': return 'error';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.name}!
      </Typography>

      <Grid container spacing={3}>
        {/* Wallet Balance Card */}
        <Grid item xs={12} md={6}>
          <Card elevation={3} sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AccountBalanceWallet sx={{ fontSize: 40, mr: 2 }} />
                <Typography variant="h6">Wallet Balance</Typography>
              </Box>
              <Typography variant="h3">
                ₹{wallet ? wallet.balance.toLocaleString('en-IN') : '0.00'}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
                {wallet?.currency || 'INR'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Quick Actions</Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  fullWidth
                  onClick={() => navigate('/topup')}
                >
                  Top Up Wallet
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<SwapHoriz />}
                  fullWidth
                  onClick={() => navigate('/transfer')}
                >
                  Transfer Money
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<History />}
                  fullWidth
                  onClick={() => navigate('/transactions')}
                >
                  View All Transactions
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Transactions */}
        <Grid item xs={12}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recent Transactions</Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {transactions.length > 0 ? (
                      transactions.map((tx) => (
                        <TableRow key={tx.id}>
                          <TableCell>{new Date(tx.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Chip label={tx.type} color={getTypeColor(tx.type)} size="small" />
                          </TableCell>
                          <TableCell>₹{tx.amount.toLocaleString('en-IN')}</TableCell>
                          <TableCell>
                            <Chip
                              label={tx.status}
                              color={tx.status === 'SUCCESS' ? 'success' : 'default'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">No transactions yet</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
