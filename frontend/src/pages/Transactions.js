import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Box, ToggleButton, ToggleButtonGroup
} from '@mui/material';
import { getTransactionHistory } from '../services/api';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const data = await getTransactionHistory();
      setTransactions(data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const filteredTransactions = filter === 'ALL'
    ? transactions
    : transactions.filter(tx => tx.type === filter);

  const getTypeColor = (type) => {
    switch (type) {
      case 'TOP_UP': return 'success';
      case 'TRANSFER': return 'warning';
      case 'WITHDRAWAL': return 'error';
      default: return 'default';
    }
  };

  const getAmountDisplay = (tx, userEmail) => {
    if (tx.type === 'TOP_UP') return `+₹${tx.amount}`;
    if (tx.type === 'TRANSFER' && tx.senderEmail === userEmail) return `-₹${tx.amount}`;
    if (tx.type === 'TRANSFER') return `+₹${tx.amount}`;
    return `₹${tx.amount}`;
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Transaction History
        </Typography>

        <Box sx={{ mb: 3 }}>
          <ToggleButtonGroup
            value={filter}
            exclusive
            onChange={(e, val) => val && setFilter(val)}
            size="small"
          >
            <ToggleButton value="ALL">All</ToggleButton>
            <ToggleButton value="TOP_UP">Top Up</ToggleButton>
            <ToggleButton value="TRANSFER">Transfer</ToggleButton>
            <ToggleButton value="WITHDRAWAL">Withdrawal</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>From/To</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      {new Date(tx.createdAt).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell>
                      <Chip label={tx.type} color={getTypeColor(tx.type)} size="small" />
                    </TableCell>
                    <TableCell sx={{
                      color: tx.type === 'TOP_UP' || (tx.type === 'TRANSFER' && tx.receiverEmail) ? 'green' : 'red',
                      fontWeight: 'bold'
                    }}>
                      {getAmountDisplay(tx, localStorage.getItem('userEmail'))}
                    </TableCell>
                    <TableCell>
                      {tx.senderEmail && `From: ${tx.senderEmail}`}
                      {tx.receiverEmail && `To: ${tx.receiverEmail}`}
                    </TableCell>
                    <TableCell>{tx.description || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={tx.status}
                        color={tx.status === 'SUCCESS' ? 'success' : tx.status === 'PENDING' ? 'warning' : 'error'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No transactions found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default Transactions;
