'use client';

import { useEffect, useState } from 'react';
import { useAdmin } from '@/lib/contexts/admin-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, Eye } from 'lucide-react';

export default function AdminReports() {
  const { reports, getReports, resolveReport, isLoading } = useAdmin();
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [resolution, setResolution] = useState('');

  useEffect(() => {
    getReports();
  }, [getReports]);

  const filteredReports = reports.filter(
    report => !filterStatus || report.status === filterStatus
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      case 'investigating':
        return 'bg-yellow-100 text-yellow-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'dismissed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleResolve = (reportId: string) => {
    if (resolution.trim()) {
      resolveReport(reportId, resolution);
      setResolution('');
      setSelectedReport(null);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Reports Management</h1>
        <p className="text-muted-foreground">Review and resolve platform reports</p>
      </div>

      {/* Filter */}
      <Card className="p-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Filter by Status</label>
          <select
            value={filterStatus || ''}
            onChange={(e) => setFilterStatus(e.target.value || null)}
            className="w-full md:w-48 px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>
      </Card>

      {/* Reports List */}
      <div className="space-y-4">
        {isLoading ? (
          <Card className="p-6 text-center">Loading reports...</Card>
        ) : filteredReports.length > 0 ? (
          filteredReports.map((report) => (
            <Card key={report.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    <h3 className="text-lg font-semibold text-foreground">{report.title}</h3>
                    <Badge className={getSeverityColor(report.severity)}>
                      {report.severity}
                    </Badge>
                    <Badge className={getStatusColor(report.status)}>
                      {report.status}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mb-3">{report.description}</p>
                  {report.reason && (
                    <p className="text-sm text-foreground mb-2">
                      <span className="font-medium">User reason:</span> {report.reason}
                    </p>
                  )}
                  {report.escalationNote && (
                    <p className="text-sm text-foreground mb-2">
                      <span className="font-medium">Escalation note:</span> {report.escalationNote}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Type: <span className="font-medium capitalize">{report.type}</span> |
                    Reported: {new Date(report.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Resolution Section */}
              {selectedReport === report.id ? (
                <div className="bg-secondary/50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-foreground mb-2">Resolution Notes</label>
                  <textarea
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    placeholder="Describe the actions taken to resolve this report..."
                    rows={3}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary mb-3"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handleResolve(report.id)}
                      className="gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Resolve Report
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedReport(null);
                        setResolution('');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {report.status === 'resolved' && report.resolution && (
                    <div className="flex-1 bg-green-50 p-3 rounded-lg border border-green-200">
                      <p className="text-sm text-green-800">
                        <span className="font-medium">Resolution:</span> {report.resolution}
                      </p>
                    </div>
                  )}
                  {report.status !== 'resolved' && (
                    <Button
                      variant="outline"
                      onClick={() => setSelectedReport(report.id)}
                      className="gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Take Action
                    </Button>
                  )}
                </div>
              )}
            </Card>
          ))
        ) : (
          <Card className="p-6 text-center text-muted-foreground">
            No reports found
          </Card>
        )}
      </div>

      <p className="text-sm text-muted-foreground mt-4">
        Total reports: {reports.length} | Filtered: {filteredReports.length}
      </p>
    </div>
  );
}
