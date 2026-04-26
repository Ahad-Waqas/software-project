'use client';

import { useEffect, useState } from 'react';
import { useModerator } from '@/lib/contexts/moderator-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Ban, Undo, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { User } from '@/types';

export default function ModeratorUsersPage() {
  const { suspendedUsers, suspendUser, unsuspendUser, getStats, allUsers, suspendedUserRecords } = useModerator();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    getStats();
  }, [getStats]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">User Moderation</h1>
        <p className="text-muted-foreground">Manage user warnings and suspensions</p>
      </div>

      {/* Suspended Users */}
      <Card className="p-4 bg-red-50 border-red-200">
        <h3 className="font-semibold text-red-900 mb-2">Suspended Users: {suspendedUsers.length}</h3>
        <p className="text-sm text-red-800">Users currently suspended from the platform</p>
      </Card>

      <Card className="overflow-hidden">
        <table className="w-full">
          <thead className="bg-secondary border-b border-border">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Role</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allUsers.map((user) => {
              const isSuspended = suspendedUsers.includes(user.id);
              return (
                <tr key={user.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-foreground">{user.name}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{user.email}</td>
                  <td className="px-6 py-4 text-sm capitalize">{user.role}</td>
                  <td className="px-6 py-4">
                    {isSuspended ? (
                      <Badge className="bg-red-100 text-red-800">
                        <Ban className="w-3 h-3 mr-1" />
                        Suspended
                      </Badge>
                    ) : (
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Active
                      </Badge>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="gap-2" onClick={() => setSelectedUser(user)}>
                        <Eye className="w-4 h-4" />
                        View
                      </Button>
                      {user.role !== 'admin' && (
                        isSuspended ? (
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => unsuspendUser(user.id)}>
                            <Undo className="w-4 h-4 mr-2" />
                            Unsuspend
                          </Button>
                        ) : (
                          <Button size="sm" variant="destructive" onClick={() => suspendUser(user.id, 'Violation of platform policies')}>
                            <Ban className="w-4 h-4 mr-2" />
                            Suspend
                          </Button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {selectedUser && (
        <Card className="p-6">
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
          {suspendedUsers.includes(selectedUser.id) && (
            <div className="mt-4 p-3 rounded bg-red-50 border border-red-200 text-sm text-red-900">
              Suspended: {suspendedUserRecords.find(record => record.userId === selectedUser.id)?.reason || 'Policy violation'}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
