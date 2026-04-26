'use client';

import { useState } from 'react';
import { useAdmin } from '@/lib/contexts/admin-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Send, RefreshCw } from 'lucide-react';

export default function AdminWallet() {
  const { users, refundCoins } = useAdmin();
  const { wallets, addTransaction } = useWallet();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');

  const walletList = Object.values(wallets);
  const totalCoinsInSystem = walletList.reduce((sum, item) => sum + item.availableCoins + item.lockedCoins, 0);
  const totalLockedCoins = walletList.reduce((sum, item) => sum + item.lockedCoins, 0);
  const totalAvailableCoins = walletList.reduce((sum, item) => sum + item.availableCoins, 0);

  const filteredUsers = users.filter(
    user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRefund = (userId: string) => {
    if (refundAmount && refundReason) {
      refundCoins(userId, parseInt(refundAmount), refundReason);
      addTransaction({
        userId,
        type: 'credit',
        amount: parseInt(refundAmount, 10),
        coinsAmount: parseInt(refundAmount, 10),
        description: `Admin refund: ${refundReason}`,
        status: 'completed',
      });
      setRefundAmount('');
      setRefundReason('');
      setSelectedUser(null);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Wallet Management</h1>
        <p className="text-muted-foreground">Manage user wallets and coin transactions</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Coins in System</p>
              <p className="text-3xl font-bold text-foreground">
                {totalCoinsInSystem.toLocaleString()}
              </p>
            </div>
            <DollarSign className="w-10 h-10 text-yellow-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Coins Locked</p>
              <p className="text-3xl font-bold text-foreground">
                {totalLockedCoins.toLocaleString()}
              </p>
            </div>
            <RefreshCw className="w-10 h-10 text-blue-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Available Coins</p>
              <p className="text-3xl font-bold text-foreground">
                {totalAvailableCoins.toLocaleString()}
              </p>
            </div>
            <Send className="w-10 h-10 text-green-500 opacity-50" />
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card className="p-6 mb-6">
        <input
          type="text"
          placeholder="Search users by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </Card>

      {/* Users Table */}
      <Card className="overflow-hidden">
        <table className="w-full">
          <thead className="bg-secondary border-b border-border">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">User</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Role</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Balance</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total Earned</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{user.name}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{user.email}</td>
                  <td className="px-6 py-4">
                    <Badge className="bg-blue-100 text-blue-800">
                      {user.role.replace('-', ' ')}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground">
                    {wallets[user.id]?.availableCoins || 0} coins
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground">
                    {wallets[user.id]?.totalEarnings || 0} coins
                  </td>
                  <td className="px-6 py-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedUser(selectedUser === user.id ? null : user.id)}
                    >
                      {selectedUser === user.id ? 'Cancel' : 'Refund'}
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Refund Form */}
        {selectedUser && (
          <div className="border-t border-border p-6 bg-secondary/50">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Issue Refund to {filteredUsers.find(u => u.id === selectedUser)?.name}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Refund Amount (Coins)</label>
                <input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder="Enter amount..."
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Reason</label>
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Reason for refund..."
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex items-end gap-2">
                <Button
                  onClick={() => handleRefund(selectedUser)}
                  className="w-full"
                >
                  Process Refund
                </Button>
              </div>
            </div>
            <div className="mt-6">
              <h4 className="text-sm font-semibold text-foreground mb-2">Recent Wallet History</h4>
              <div className="max-h-56 overflow-y-auto space-y-2">
                {(wallets[selectedUser]?.transactions || []).slice().reverse().slice(0, 8).map((transaction) => (
                  <div key={transaction.id} className="text-xs bg-background rounded border border-border p-2">
                    <p className="font-medium text-foreground">{transaction.description}</p>
                    <p className="text-muted-foreground">
                      {transaction.type} | {transaction.coinsAmount} coins | {new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
                {(wallets[selectedUser]?.transactions || []).length === 0 && (
                  <p className="text-xs text-muted-foreground">No transactions yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>

      <p className="text-sm text-muted-foreground mt-4">
        Total users: {users.length} | Filtered: {filteredUsers.length}
      </p>
    </div>
  );
}
