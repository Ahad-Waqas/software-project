'use client';

import { useEffect } from 'react';
import { useModerator } from '@/lib/contexts/moderator-context';
import { Card } from '@/components/ui/card';
import { AlertCircle, Check, Ban, Trash2, Clock } from 'lucide-react';

export default function ModeratorLogsPage() {
  const { getModerationLogs } = useModerator();
  const logs = getModerationLogs();

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'warn':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      case 'suspend':
        return <Ban className="w-4 h-4 text-red-600" />;
      case 'unsuspend':
        return <Check className="w-4 h-4 text-green-600" />;
      case 'delete-content':
        return <Trash2 className="w-4 h-4 text-red-600" />;
      case 'approve-job':
        return <Check className="w-4 h-4 text-green-600" />;
      case 'reject-job':
        return <Trash2 className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActionLabel = (action: string) => {
    return action.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'warn':
        return 'bg-yellow-100 text-yellow-800';
      case 'suspend':
      case 'delete-content':
      case 'reject-job':
        return 'bg-red-100 text-red-800';
      case 'unsuspend':
      case 'approve-job':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Moderation Logs</h1>
        <p className="text-muted-foreground">View all moderation actions and history</p>
      </div>

      {/* Summary */}
      <Card className="p-6 bg-gradient-to-r from-primary/10 to-primary/5">
        <p className="text-sm text-muted-foreground mb-1">Total Actions</p>
        <p className="text-4xl font-bold text-foreground">{logs.length}</p>
      </Card>

      {/* Logs Timeline */}
      <div className="space-y-3">
        {logs.length === 0 ? (
          <Card className="p-8 text-center">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground">No logs yet</p>
            <p className="text-muted-foreground">Start moderating to see logs here</p>
          </Card>
        ) : (
          logs.map(log => (
            <Card key={log.id} className="p-4">
              <div className="flex items-start gap-4">
                <div className="mt-1">{getActionIcon(log.action)}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-bold px-2 py-1 rounded ${getActionColor(log.action)}`}>
                      {getActionLabel(log.action)}
                    </span>
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded capitalize">
                      {log.targetType}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">
                    <strong>Target:</strong> {log.targetId}
                  </p>
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>Reason:</strong> {log.reason}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
