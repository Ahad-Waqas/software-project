'use client';

import { useAdmin } from '@/lib/contexts/admin-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Eye } from 'lucide-react';
import { useState } from 'react';
import { getSuspendedUsers } from '@/lib/user-access';
import { User } from '@/types';

export default function AdminUsers() {
  const { users, suspendUser } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [suspendedIds, setSuspendedIds] = useState<string[]>(() =>
    getSuspendedUsers().map(record => record.userId)
  );

  const filteredUsers = users.filter(
    user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'freelancer':
        return 'bg-blue-100 text-blue-800';
      case 'job-poster':
        return 'bg-green-100 text-green-800';
      case 'admin':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSuspend = (userId: string) => {
    suspendUser(userId, 'Violation of platform policies');
    setSuspendedIds(getSuspendedUsers().map(record => record.userId));
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">User Management</h1>
        <p className="text-muted-foreground">Manage platform users and their access</p>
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
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Role</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">KYC Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Rating</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-foreground">{user.name}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{user.email}</td>
                  <td className="px-6 py-4">
                    <Badge className={getRoleBadgeColor(user.role)}>
                      {user.role.replace('-', ' ')}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={user.kycVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                      {user.kycVerified ? 'Verified' : 'Pending'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">
                    {user.rating ? user.rating.toFixed(1) : 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => setSelectedUser(user)}
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </Button>
                      {user.role !== 'admin' && !suspendedIds.includes(user.id) && (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="gap-2"
                          onClick={() => handleSuspend(user.id)}
                        >
                          <Shield className="w-4 h-4" />
                          Suspend
                        </Button>
                      )}
                      {suspendedIds.includes(user.id) && (
                        <Badge className="bg-red-100 text-red-800">Suspended</Badge>
                      )}
                    </div>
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
      </Card>

      <p className="text-sm text-muted-foreground mt-4">
        Total users: {users.length} | Filtered: {filteredUsers.length}
      </p>

      {selectedUser && (
        <Card className="p-6 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-semibold text-foreground">User Details</h2>
            <Button variant="outline" size="sm" onClick={() => setSelectedUser(null)}>
              Close
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <p><strong>Name:</strong> {selectedUser.name}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Phone:</strong> {selectedUser.phone}</p>
            <p><strong>Role:</strong> {selectedUser.role}</p>
            <p><strong>KYC:</strong> {selectedUser.kycVerified ? 'Verified' : 'Pending'}</p>
            <p><strong>Created:</strong> {new Date(selectedUser.createdAt).toLocaleString()}</p>
          </div>
        </Card>
      )}
    </div>
  );
}
