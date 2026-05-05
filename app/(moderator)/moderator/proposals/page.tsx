'use client';

import { useEffect } from 'react';
import { useModerator } from '@/lib/contexts/moderator-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Coins, CheckCircle, XCircle } from 'lucide-react';

export default function ModeratorProposalsPage() {
  const { flaggedProposals, unflagProposal, getStats } = useModerator();

  useEffect(() => {
    getStats();
  }, [getStats]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Proposal Moderation</h1>
        <p className="text-muted-foreground">Review and moderate proposal submissions</p>
      </div>

      {/* Flagged Proposals */}
      <div className="space-y-4">
        {flaggedProposals.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground">No flagged proposals</p>
            <p className="text-muted-foreground">All proposals are compliant</p>
          </Card>
        ) : (
          flaggedProposals.map(proposal => (
            <Card key={proposal.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-2">Freelancer ID: {proposal.freelancerId}</p>
                  <p className="text-foreground mb-3">{proposal.coverLetter}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded flex items-center gap-1">
                      <Coins className="w-3 h-3" />
                      {proposal.bidAmountCoins} coins bid
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                      {proposal.estimatedDuration}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border">
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => unflagProposal(proposal.id)}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
                <Button variant="destructive">
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
