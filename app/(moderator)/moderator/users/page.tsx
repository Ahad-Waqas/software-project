'use client';

import { useEffect, useState } from 'react';
import { useModerator } from '@/lib/contexts/moderator-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, Ban, Undo } from 'lucide-react';

export default function ModeratorUsersPage() {
  const { suspendedUsers, warnUser, suspendUser, unsuspendUser, getStats } = useModerator();
  const [warningReason, setWarningReason] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    getStats();
  }, [getStats]);

  // Mock suspended users data
  const mockSuspendedUsers = [
    {
      id: 'user1',
      name: 'Suspicious User',
      email: 'suspect@example.com',
      role: 'freelancer',
      reason: 'Multiple identical proposals',
      suspendedDate: '2024-05-01',
    },
  ];

  const displayUsers = suspendedUsers.length > 0 ? mockSuspendedUsers : [];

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

      <div className="space-y-4">
        {displayUsers.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground">No suspended users</p>
            <p className="text-muted-foreground">All users are in good standing</p>
          </Card>
        ) : (
          displayUsers.map(user => (
            <Card key={user.id} className="p-6 border-red-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <Ban className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">{user.name}</h3>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded capitalize">
                      {user.role}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                      Suspended {new Date(user.suspendedDate).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    <strong>Reason:</strong> {user.reason}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setExpandedId(expandedId === user.id ? null : user.id)}
                >
                  {expandedId === user.id ? 'Collapse' : 'Expand'}
                </Button>
              </div>

              {expandedId === user.id && (
                <div className="mt-4 pt-4 border-t border-border space-y-4">
                  <div className="flex gap-3">
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => unsuspendUser(user.id)}
                    >
                      <Undo className="w-4 h-4 mr-2" />
                      Unsuspend
                    </Button>
                    <Button variant="outline">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Keep Suspended
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
