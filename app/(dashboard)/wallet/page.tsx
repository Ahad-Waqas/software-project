'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Send,
  Download,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet as WalletIcon,
} from 'lucide-react';
import { mockCoinPackages, mockUsers } from '@/lib/mock-data';
import {
  defaultPlatformSettings,
  mergePlatformSettings,
  PLATFORM_SETTINGS_STORAGE_KEY,
} from '@/lib/platform-settings';

export default function WalletPage() {
  const { user } = useAuth();
  const { proposals, getJobById } = useJobs();
  const { wallet, addCoins, addTransaction } = useWallet();
  const [activeTab, setActiveTab] = useState<'overview' | 'buy' | 'withdraw' | 'transfer'>('overview');
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferEmail, setTransferEmail] = useState('');
  const [transferError, setTransferError] = useState('');
  const [isBuyDialogOpen, setIsBuyDialogOpen] = useState(false);
  const [isProcessingBuy, setIsProcessingBuy] = useState(false);
  const [buySuccessMessage, setBuySuccessMessage] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [customCoinsInput, setCustomCoinsInput] = useState('');
  const [coinRatePerDollar, setCoinRatePerDollar] = useState(defaultPlatformSettings.coinsPerDollar);

  useEffect(() => {
    const stored = localStorage.getItem(PLATFORM_SETTINGS_STORAGE_KEY);
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored);
      const settings = mergePlatformSettings(parsed);
      setCoinRatePerDollar(settings.coinsPerDollar);
    } catch (_error) {}
  }, []);

  const handleStartBuy = (packageId: string | null) => {
    setSelectedPackage(packageId);
    setBuySuccessMessage('');
    setIsBuyDialogOpen(true);
  };

  const handleBuyCoins = async () => {
    const pkg = selectedPackage ? mockCoinPackages.find(p => p.id === selectedPackage) : null;
    const customCoins = Number(customCoinsInput);
    const isCustomBuy = !pkg;
    const customCoinsAmount = Number.isFinite(customCoins) ? Math.floor(customCoins) : 0;
    const coinsToBuy = pkg ? pkg.coins : customCoinsAmount;
    if (coinsToBuy <= 0 || !cardName || !cardNumber || !cardExpiry || !cardCvv) return;

    setIsProcessingBuy(true);
    await new Promise((resolve) => setTimeout(resolve, 2200));
    addCoins(
      coinsToBuy,
      isCustomBuy ? `Purchased ${coinsToBuy} custom coins` : `Purchased ${coinsToBuy} coins`
    );
    setIsProcessingBuy(false);
    setBuySuccessMessage(`Payment approved. ${coinsToBuy} coins have been added to your wallet.`);
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setTimeout(() => {
      setIsBuyDialogOpen(false);
      setSelectedPackage(null);
      setBuySuccessMessage('');
      setCustomCoinsInput('');
    }, 1200);
  };

  const handleCloseBuyDialog = () => {
    if (isProcessingBuy) return;
    setIsBuyDialogOpen(false);
    setSelectedPackage(null);
    setBuySuccessMessage('');
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setCustomCoinsInput('');
  };

  const selectedCoinPackage = selectedPackage ? mockCoinPackages.find((pkg) => pkg.id === selectedPackage) : null;
  const customCoins = Number(customCoinsInput);
  const normalizedCustomCoins = Number.isFinite(customCoins) ? Math.floor(customCoins) : 0;
  const customPrice = normalizedCustomCoins > 0 ? normalizedCustomCoins / coinRatePerDollar : 0;
  const buyCoinsAmount = selectedCoinPackage ? selectedCoinPackage.coins : normalizedCustomCoins;
  const buyPriceAmount = selectedCoinPackage ? selectedCoinPackage.price : customPrice;

  const validateBuyForm = () => {
    return (
      buyCoinsAmount > 0 &&
      cardName.trim().length > 2 &&
      cardNumber.replace(/\s/g, '').length >= 16 &&
      cardExpiry.trim().length >= 4 &&
      cardCvv.trim().length >= 3
    );
  };

  const handleCardNumberChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleCardExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length < 3) {
      setCardExpiry(digits);
      return;
    }
    setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
  };

  const handleCardCvvChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    setCardCvv(digits);
  };

  const handleBuyPackageFromCard = (packageId: string | null) => {
    const pkg = mockCoinPackages.find(p => p.id === packageId);
    if ((pkg || packageId === null) && !isProcessingBuy) {
      handleStartBuy(packageId);
    }
  };

  if (!wallet) {
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-foreground">Wallet</h1>
        <Card className="p-12 text-center">
          <WalletIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">Loading wallet...</p>
        </Card>
      </div>
    );
  }

  const freelancerPendingLockedCoins = user?.role === 'freelancer'
    ? proposals
        .filter((proposal) => {
          if (proposal.freelancerId !== user.id || proposal.status !== 'accepted') {
            return false;
          }
          const job = getJobById(proposal.jobId);
          return job?.status === 'in-progress';
        })
        .reduce((sum, proposal) => sum + proposal.bidAmountCoins, 0)
    : 0;

  const pendingBalanceCoins = user?.role === 'freelancer'
    ? freelancerPendingLockedCoins
    : wallet.pendingBalance;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Wallet</h1>
        <p className="text-muted-foreground mt-2">Manage your coins and transactions</p>
      </div>

      {/* Wallet Balance Card */}
      <Card className="p-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm mb-2">Available Balance</p>
            <div className="flex items-center gap-3">
              <Coins className="w-8 h-8 text-primary" />
              <h2 className="text-4xl font-bold text-foreground">{wallet.availableCoins || 0}</h2>
              <span className="text-muted-foreground text-sm">coins</span>
            </div>
            {wallet.lockedCoins > 0 && (
              <p className="text-sm text-primary mt-2">{wallet.lockedCoins} coins locked</p>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-3">
            <Button
              onClick={() => setActiveTab('buy')}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Buy Coins
            </Button>
            <Button variant="outline" onClick={() => setActiveTab('withdraw')}>
              <Download className="w-4 h-4 mr-2" />
              Withdraw
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm mb-1">Pending Balance</p>
              <p className="text-2xl font-bold text-foreground">{pendingBalanceCoins} coins</p>
              {user?.role === 'freelancer' && pendingBalanceCoins > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Locked by accepted proposals until job completion
                </p>
              )}
            </div>
            <Clock className="w-8 h-8 text-yellow-600 opacity-20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm mb-1">Total Earnings</p>
              <p className="text-2xl font-bold text-foreground">${wallet.totalEarnings}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600 opacity-20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm mb-1">Total Spent</p>
              <p className="text-2xl font-bold text-foreground">${wallet.totalSpent}</p>
            </div>
            <TrendingDown className="w-8 h-8 text-red-600 opacity-20" />
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tab Navigation and Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Buy Coins */}
          {activeTab === 'buy' && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Buy Coins</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockCoinPackages.map(pkg => (
                  <button
                    key={pkg.id}
                    onClick={() => handleBuyPackageFromCard(pkg.id)}
                    className={`relative p-6 rounded-xl border-2 transition-all text-left group ${
                      selectedPackage === pkg.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary'
                    }`}
                  >
                    {pkg.popular && (
                      <div className="absolute top-0 right-4 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-b-lg">
                        POPULAR
                      </div>
                    )}

                    <h3 className="text-lg font-bold text-foreground mb-2">{pkg.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4">{pkg.coins} coins</p>

                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-2xl font-bold text-foreground">${pkg.price}</span>
                      {pkg.discount && (
                        <span className="text-xs text-green-600 font-medium">
                          Save {pkg.discount}%
                        </span>
                      )}
                    </div>

                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 group-hover:shadow-lg transition-shadow">
                      Buy Now
                    </Button>
                  </button>
                ))}
              </div>
              <div className="mt-6 p-4 border border-border rounded-xl">
                <h3 className="text-base font-semibold text-foreground mb-2">Custom Coins</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Rate from settings: {coinRatePerDollar} coins per $1
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    type="number"
                    min={1}
                    value={customCoinsInput}
                    onChange={(e) => setCustomCoinsInput(e.target.value)}
                    placeholder="Enter custom coins"
                  />
                  <Button
                    onClick={() => handleBuyPackageFromCard(null)}
                    disabled={!customCoinsInput || Number(customCoinsInput) <= 0}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Buy Custom
                  </Button>
                </div>
                {Number(customCoinsInput) > 0 && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Estimated price: ${customPrice.toFixed(2)}
                  </p>
                )}
              </div>

              <div className="mt-8 p-4 bg-primary/10 border border-primary/20 rounded-lg text-sm text-foreground">
                <p className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="font-medium">Transaction Processing</span>
                </p>
                <p className="text-muted-foreground text-sm">
                  Transactions are processed securely through our payment gateway. Coins are added instantly upon successful payment.
                </p>
              </div>
            </Card>
          )}

          {/* Withdraw */}
          {activeTab === 'withdraw' && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Withdraw Coins</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (withdrawAmount && Number(withdrawAmount) > 0) {
                    addTransaction({
                      userId: wallet.userId,
                      type: 'debit',
                      amount: Number(withdrawAmount),
                      coinsAmount: Number(withdrawAmount),
                      description: `Withdrawal request`,
                      relatedType: 'job',
                      status: 'pending',
                    });
                    setWithdrawAmount('');
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Amount (coins)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foreground">💰</span>
                    <Input
                      type="number"
                      placeholder="0"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="pl-10"
                      step="1"
                      max={wallet.availableCoins}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Available: {wallet.availableCoins} coins
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={!withdrawAmount || Number(withdrawAmount) <= 0 || Number(withdrawAmount) > wallet.availableCoins}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Request Withdrawal
                </Button>
              </form>

              <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-sm text-foreground">
                <p className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                  <span className="font-medium">Withdrawal Information</span>
                </p>
                <ul className="text-muted-foreground text-sm space-y-1">
                  <li>• Minimum withdrawal: 50 coins</li>
                  <li>• Processing time: 3-5 business days</li>
                  <li>• Funds will be transferred to your bank account</li>
                </ul>
              </div>
            </Card>
          )}

          {/* Transfer */}
          {activeTab === 'transfer' && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Transfer Coins</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTransferError('');
                  const amount = Number(transferAmount);
                  const recipient = Object.values(mockUsers).find(
                    (u) => u.email.toLowerCase() === transferEmail.trim().toLowerCase()
                  );

                  if (!transferEmail.trim()) {
                    setTransferError('Please enter recipient email.');
                    return;
                  }
                  if (!recipient) {
                    setTransferError('No user found with this email.');
                    return;
                  }
                  if (recipient.id === wallet.userId) {
                    setTransferError('You cannot transfer coins to your own account.');
                    return;
                  }
                  if (!Number.isFinite(amount) || amount <= 0) {
                    setTransferError('Please enter a valid transfer amount.');
                    return;
                  }
                  if (amount > wallet.availableCoins) {
                    setTransferError('Insufficient balance for this transfer.');
                    return;
                  }

                  addTransaction({
                    userId: wallet.userId,
                    type: 'transfer',
                    amount,
                    coinsAmount: amount,
                    description: `Transfer to ${recipient.email}`,
                    relatedId: recipient.id,
                    status: 'completed',
                  });
                  addTransaction({
                    userId: recipient.id,
                    type: 'credit',
                    amount,
                    coinsAmount: amount,
                    description: `Transfer received from ${user?.email || wallet.userId}`,
                    relatedId: wallet.userId,
                    status: 'completed',
                  });
                  setTransferAmount('');
                  setTransferEmail('');
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Recipient Email
                  </label>
                  <Input
                    type="email"
                    placeholder="freelancer@example.com"
                    value={transferEmail}
                    onChange={(e) => setTransferEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Amount (coins)
                  </label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    step="1"
                    max={wallet.availableCoins}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Available: {wallet.availableCoins} coins
                  </p>
                </div>
                {transferError && (
                  <p className="text-sm text-destructive">{transferError}</p>
                )}

                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={
                    !transferAmount ||
                    !transferEmail ||
                    Number(transferAmount) <= 0 ||
                    Number(transferAmount) > wallet.availableCoins
                  }
                >
                  <Send className="w-4 h-4 mr-2" />
                  Transfer Coins
                </Button>
              </form>
            </Card>
          )}

          {/* Transaction History */}
          {activeTab === 'overview' && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Recent Transactions</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {wallet.transactions.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-8 text-center">No transactions yet</p>
                ) : (
                  wallet.transactions.slice().reverse().map(transaction => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`p-2 rounded-lg ${
                          transaction.type === 'credit'
                            ? 'bg-green-500/10 text-green-600'
                            : 'bg-red-500/10 text-red-600'
                        }`}>
                          {transaction.type === 'credit' ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{transaction.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className={`font-bold ${
                          transaction.type === 'credit'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {transaction.type === 'credit' ? '+' : '-'}
                          {transaction.coinsAmount}
                        </p>
                        <div className={`flex items-center justify-end gap-1 text-xs font-medium ${
                          transaction.status === 'completed'
                            ? 'text-green-600'
                            : transaction.status === 'pending'
                            ? 'text-yellow-600'
                            : 'text-red-600'
                        }`}>
                          {transaction.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                          {transaction.status === 'pending' && <Clock className="w-3 h-3" />}
                          {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Navigation */}
          <Card className="p-4 space-y-2">
            {[
              { id: 'overview', label: 'Overview', icon: Coins },
              { id: 'buy', label: 'Buy Coins', icon: TrendingUp },
              { id: 'withdraw', label: 'Withdraw', icon: Download },
              { id: 'transfer', label: 'Transfer', icon: Send },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-muted'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </Card>

          {/* Help */}
          <Card className="p-4 space-y-2">
            <h3 className="font-bold text-foreground">Need Help?</h3>
            <p className="text-sm text-muted-foreground">
              Have questions about coins, transactions, or withdrawals?
            </p>
            <Button variant="outline" className="w-full text-sm">
              Contact Support
            </Button>
          </Card>
        </div>
      </div>

      <Dialog open={isBuyDialogOpen} onOpenChange={(open) => (!open ? handleCloseBuyDialog() : setIsBuyDialogOpen(true))}>
        <DialogContent showCloseButton={!isProcessingBuy}>
          <DialogHeader>
            <DialogTitle>Complete Coin Purchase</DialogTitle>
            <DialogDescription>
              Dummy payment form for {buyCoinsAmount} coins at ${buyPriceAmount.toFixed(2)}.
            </DialogDescription>
          </DialogHeader>

          {buySuccessMessage ? (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700">
              {buySuccessMessage}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Cardholder Name</label>
                <Input
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Alex Carter"
                  disabled={isProcessingBuy}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Card Number</label>
                <Input
                  value={cardNumber}
                  onChange={(e) => handleCardNumberChange(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                  disabled={isProcessingBuy}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Expiry</label>
                  <Input
                    value={cardExpiry}
                    onChange={(e) => handleCardExpiryChange(e.target.value)}
                    placeholder="MM/YY"
                    disabled={isProcessingBuy}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">CVV</label>
                  <Input
                    value={cardCvv}
                    onChange={(e) => handleCardCvvChange(e.target.value)}
                    placeholder="123"
                    disabled={isProcessingBuy}
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseBuyDialog} disabled={isProcessingBuy}>
              Cancel
            </Button>
            <Button onClick={handleBuyCoins} disabled={!validateBuyForm() || isProcessingBuy || !!buySuccessMessage}>
              {isProcessingBuy ? 'Processing Payment...' : 'Pay Now'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
