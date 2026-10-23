import { FiFileText, FiDollarSign, FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi';

function ExpenseSummaryCards({
  totalClaims,
  totalAmount,
  approvedAmount,
  pendingAmount,
  rejectedAmount,
  loading,
  error,
}) {
  function formatAmount(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  const cards = [
    {
      title: 'Total Claims',
      value: totalClaims,
      icon: FiFileText,
      iconColor: 'text-[#042e41]',
      iconBg: 'bg-[#e5eef2]',
    },
    {
      title: 'Total Claim Amount',
      value: formatAmount(totalAmount),
      icon: FiDollarSign,
      iconColor: 'text-[#042e41]',
      iconBg: 'bg-[#e5eef2]',
    },
    {
      title: 'Approved Amount',
      value: formatAmount(approvedAmount),
      icon: FiCheckCircle,
      iconColor: 'text-green-600',
      iconBg: 'bg-green-100',
    },
    {
      title: 'Pending Amount',
      value: formatAmount(pendingAmount),
      icon: FiClock,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-100',
    },
    {
      title: 'Rejected Amount',
      value: formatAmount(rejectedAmount),
      icon: FiXCircle,
      iconColor: 'text-red-600',
      iconBg: 'bg-red-100',
    },
  ];

  return (
    <div className="mb-5">
      {error && (
        <p className="mb-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.iconBg} ${card.iconColor}`}
              >
                <Icon size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{card.title}</p>

                <h3 className="mt-1 break-words text-lg font-bold text-[#042e41]">
                  {loading ? 'Loading...' : card.value}
                </h3>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ExpenseSummaryCards;
