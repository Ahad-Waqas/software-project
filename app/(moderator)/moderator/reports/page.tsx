'use client';

import { useEffect, useState } from 'react';
import { useModerator } from '@/lib/contexts/moderator-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle, XCircle, Filter } from 'lucide-react';

export default function ModeratorReportsPage() {
  const { reports, getReports, resolveReport, escalateReport } = useModerator();
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'investigating' | 'resolved'>('all');
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [resolution, setResolution] = useState<Record<string, string>>({});
  const [escalation, setEscalation] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    getReports();
  }, [getReports]);

  const filteredReports = reports.filter(report => {
    if (report.queue === 'admin') return false;
    const statusMatch = filterStatus === 'all' || report.status === filterStatus;
    const severityMatch = filterSeverity === 'all' || report.severity === filterSeverity;
    return statusMatch && severityMatch;
  });

  const handleResolve = (reportId: string) => {
    if (resolution[reportId]) {
      resolveReport(reportId, resolution[reportId]);
      setResolution(prev => {
        const newRes = { ...prev };
        delete newRes[reportId];
        return newRes;
      });
      setExpandedId(null);
    }
  };

  const handleEscalate = (reportId: string) => {
    if (!escalation[reportId]) return;
    escalateReport(reportId, escalation[reportId]);
    setEscalation(prev => {
      const next = { ...prev };
      delete next[reportId];
      return next;
    });
    setExpandedId(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Reports</h1>
        <p className="text-muted-foreground">Review and resolve community reports</p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Filter:</span>
          </div>

          <div>
            <label className="text-xs text-muted-foreground">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 text-sm border border-input rounded-lg bg-background"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-muted-foreground">Severity</label>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as any)}
              className="px-3 py-2 text-sm border border-input rounded-lg bg-background"
            >
              <option value="all">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground">No reports found</p>
            <p className="text-muted-foreground">All reports matching your filters have been resolved</p>
          </Card>
        ) : (
          filteredReports.map(report => (
            <Card key={report.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                      report.severity === 'high' ? 'bg-red-100 text-red-800' :
                      report.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {report.severity === 'high' && <AlertCircle className="w-3 h-3" />}
                      {report.severity.toUpperCase()}
                    </span>
                    <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-medium capitalize">
                      {report.type}
                    </span>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      report.status === 'resolved' ? 'bg-green-100 text-green-800' :
                      report.status === 'investigating' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1">{report.title}</h3>
                  <p className="text-muted-foreground mb-2">{report.description}</p>
                  {report.reason && (
                    <p className="text-sm text-foreground mb-2">
                      <span className="font-medium">User reason:</span> {report.reason}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Reported on {new Date(report.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setExpandedId(expandedId === report.id ? null : report.id)}
                >
                  {expandedId === report.id ? 'Collapse' : 'Expand'}
                </Button>
              </div>

              {expandedId === report.id && (
                <div className="mt-4 pt-4 border-t border-border space-y-4">
                  {report.status === 'pending' || report.status === 'investigating' ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Resolution Note
                        </label>
                        <textarea
                          value={resolution[report.id] || ''}
                          onChange={(e) => setResolution(prev => ({
                            ...prev,
                            [report.id]: e.target.value,
                          }))}
                          placeholder="Enter your resolution note..."
                          className="w-full px-3 py-2 text-sm border border-input rounded-lg bg-background"
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-3">
                        <Button
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleResolve(report.id)}
                          disabled={!resolution[report.id]}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Resolve
                        </Button>
                        <Button variant="outline" onClick={() => setFilterStatus('investigating')}>
                          <AlertCircle className="w-4 h-4 mr-2" />
                          Investigate
                        </Button>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Escalation Note (to Admin)
                        </label>
                        <textarea
                          value={escalation[report.id] || ''}
                          onChange={(e) => setEscalation(prev => ({
                            ...prev,
                            [report.id]: e.target.value,
                          }))}
                          placeholder="Why this needs admin review..."
                          className="w-full px-3 py-2 text-sm border border-input rounded-lg bg-background"
                          rows={2}
                        />
                        <Button
                          variant="outline"
                          className="mt-2"
                          onClick={() => handleEscalate(report.id)}
                          disabled={!escalation[report.id]}
                        >
                          Escalate to Admin
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div>
                      {report.escalationNote && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-foreground mb-1">Escalation Note:</p>
                          <p className="text-sm text-muted-foreground">{report.escalationNote}</p>
                        </div>
                      )}
                      <p className="text-sm font-medium text-foreground mb-2">Resolution:</p>
                      <p className="text-sm text-muted-foreground">{report.resolution}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Resolved on {report.resolvedAt ? new Date(report.resolvedAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
