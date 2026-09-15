import React, { useEffect, useState, useMemo } from 'react';
import { useKAuth } from '../../../hook/KAuthContext';
import { getAlldetailsAllClients } from '../../../Api/kaizen';
import {
  FiPhone,
  FiMail,
  FiMoreVertical,
  FiRefreshCw,
  FiUser,
  FiMapPin,
  FiHome,
  FiBriefcase,
  FiDollarSign,
  FiFileText,
  FiUsers,
  FiArrowLeft
} from 'react-icons/fi';
import Modal from '../../components/Modal';
import { useLocation,useNavigate } from 'react-router-dom';

/* ---------------- Helpers ---------------- */
const formatPhone = (num) => {
  if (!num) return '';
  const digits = String(num).replace(/\D/g, '');
  if (digits.length === 10) return `+91-${digits.slice(0, 5)}-${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91'))
    return `+91-${digits.slice(2, 7)}-${digits.slice(7)}`;
  return num;
};

const formatDate = (val) =>
  val
    ? new Date(val).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

const formatCurrency = (val) =>
  val != null && val !== ''
    ? `₹${Number(val).toLocaleString('en-IN')}`
    : '—';

const statusColor = (status) => {
  switch ((status || '').toLowerCase()) {
    case 'open':
      return 'bg-green-100 text-green-700';
    case 'closed':
      return 'bg-red-100 text-red-700';
    case 'hold':
      return 'bg-amber-100 text-amber-700';
    default:
      return 'bg-gray-200 text-gray-700';
  }
};



/* ---------------- Details Content (goes inside your Modal) ---------------- */
const BRAND = '#042E41';

const ClientDetailsContent = ({ client }) => {
  if (!client) return null;

  return (
    <div className="flex flex-col gap-4">
      {/* Top summary strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <SummaryTile
          label="Client ID"
          value={`#${client.clientId ?? '—'}`}
          icon={FiBriefcase}
        />
        <SummaryTile
          label="Type"
          value={(client.type || '—').toUpperCase()}
          icon={FiFileText}
        />
        <SummaryTile
          label="Beds"
          value={client.numberOfBeds ?? '—'}
          icon={FiHome}
        />
        <SummaryTile
          label="Total Cases"
          value={client.totalCaseCount ?? 0}
          icon={FiUsers}
        />
      </div>

      {/* Two-column grid — compact cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Account Owner */}
        <CompactSection title="Account Owner" icon={FiUser}>
          <InfoGrid
            items={[
              { label: 'First Name', value: client.accountOwnerFirstName },
              { label: 'Last Name', value: client.accountOwnerLastName },
              {
                label: 'Profile',
                value: client.accountOwnerProfile?.trim() || '—',
                span: 2,
              },
            ]}
          />
        </CompactSection>

        {/* Contact Person */}
        <CompactSection title="Contact Person" icon={FiUsers}>
          <InfoGrid
            items={[
              { label: 'Name', value: client.contactPersonName },
              {
                label: 'Mobile',
                value: client.contactPersonMobile ? (
                  <a
                    href={`tel:${client.contactPersonMobile}`}
                    className="hover:underline font-medium"
                    style={{ color: BRAND }}
                  >
                    {formatPhone(client.contactPersonMobile)}
                  </a>
                ) : (
                  '—'
                ),
              },
              {
                label: 'Email',
                value: client.contactPersonEmail ? (
                  <a
                    href={`mailto:${client.contactPersonEmail}`}
                    className="hover:underline break-all font-medium"
                    style={{ color: BRAND }}
                  >
                    {client.contactPersonEmail}
                  </a>
                ) : (
                  '—'
                ),
                span: 2,
              },
            ]}
          />
        </CompactSection>

        {/* Deal Person */}
        <CompactSection title="Deal Person" icon={FiBriefcase}>
          <InfoGrid
            items={[
              { label: 'Name', value: client.dealPersonName },
              {
                label: 'Mobile',
                value: client.dealPersonMobile ? (
                  <a
                    href={`tel:${client.dealPersonMobile}`}
                    className="hover:underline font-medium"
                    style={{ color: BRAND }}
                  >
                    {formatPhone(client.dealPersonMobile)}
                  </a>
                ) : (
                  '—'
                ),
              },
              {
                label: 'Email',
                value: client.dealPersonEmail ? (
                  <a
                    href={`mailto:${client.dealPersonEmail}`}
                    className="hover:underline break-all font-medium"
                    style={{ color: BRAND }}
                  >
                    {client.dealPersonEmail}
                  </a>
                ) : (
                  '—'
                ),
                span: 2,
              },
            ]}
          />
        </CompactSection>

        {/* Billing */}
        <CompactSection title="Billing" icon={FiFileText}>
          <InfoGrid
            items={[
              { label: 'Billing Name', value: client.billingName },
              {
                label: 'Contact',
                value: client.billingContact ? (
                  <a
                    href={`tel:${client.billingContact}`}
                    className="hover:underline font-medium"
                    style={{ color: BRAND }}
                  >
                    {formatPhone(client.billingContact)}
                  </a>
                ) : (
                  '—'
                ),
              },
              { label: 'GSTIN', value: client.gstinNumber, mono: true },
              { label: 'Client Type', value: client.type },
              {
                label: 'Billing Address',
                value: client.billingAddress,
                span: 2,
              },
            ]}
          />
        </CompactSection>

        {/* Location */}
        <CompactSection title="Location & Facility" icon={FiMapPin}>
          <InfoGrid
            items={[
              { label: 'Address', value: client.address, span: 2 },
              { label: 'Number of Beds', value: client.numberOfBeds },
              { label: 'Client Type', value: client.type },
            ]}
          />
        </CompactSection>

        {/* Financials */}
        <CompactSection title="Financials" icon={FiDollarSign}>
          <div className="grid grid-cols-2 gap-3">
            <MoneyTile label="Project Amount" value={client.projectAmount} />
            <MoneyTile
              label="Amount + GST"
              value={client.projectAmountWithGst}
            />
            <MoneyTile
              label="Paid"
              value={client.projectPaidAmount}
              highlight={client.projectPaidAmount >= client.projectAmount}
            />
            <MoneyTile label="AMC Amount" value={client.amcAmount} />
            <MoneyTile label="AMC + GST" value={client.amcAmountWithGst} />
            <MoneyTile label="AMC Paid" value={client.amcPaidAmount} />
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-3">
            <MiniRow label="AMC Date" value={formatDate(client.amcDate)} />
            <MiniRow label="Total Cases" value={client.totalCaseCount ?? 0} />
          </div>
        </CompactSection>
      </div>

      {/* Projects */}
      {Array.isArray(client.projects) && client.projects.length > 0 && (
        <CompactSection title="Projects" icon={FiHome}>
          <div className="flex flex-col gap-2.5">
            {client.projects.map((p) => (
              <div
                key={p.projectId}
                className="rounded-lg border border-gray-200 bg-gray-50/60 px-4 py-3"
              >
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 text-sm">
                      {p.name || 'Project'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusColor(
                        p.status
                      )}`}
                    >
                      {p.status || 'unknown'}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-500 font-mono">
                    #{p.projectId}
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <MiniRow label="Type" value={p.type} />
                  <MiniRow label="Manager" value={p.projectManager} />
                  <MiniRow label="Start" value={formatDate(p.startDate)} />
                  <MiniRow label="End" value={formatDate(p.endDate)} />
                  <MiniRow label="Live" value={formatDate(p.liveDate)} />
                </div>
              </div>
            ))}
          </div>
        </CompactSection>
      )}
    </div>
  );
};

/* ---------------- Small Building Blocks ---------------- */

const SummaryTile = ({ label, value, icon: Icon }) => (
  <div
    className="flex items-center gap-3 rounded-xl border bg-white px-4 py-3"
    style={{ borderColor: '#D6DEE3' }}
  >
    <span
      className="inline-flex items-center justify-center w-9 h-9 rounded-lg shrink-0"
      style={{ backgroundColor: '#E6EDF1', color: BRAND }}
    >
      <Icon size={16} />
    </span>
    <div className="min-w-0">
      <p
        className="text-[10px] uppercase tracking-wide font-semibold m-0"
        style={{ color: '#7A8B95' }}
      >
        {label}
      </p>
      <p className="text-sm font-bold truncate m-0" style={{ color: BRAND }}>
        {value}
      </p>
    </div>
  </div>
);

const CompactSection = ({ title, icon: Icon, children }) => (
  <div
    className="rounded-xl border bg-white overflow-hidden"
    style={{ borderColor: '#D6DEE3' }}
  >
    <div
      className="flex items-center gap-2 px-4 py-2.5 border-b"
      style={{ backgroundColor: '#F4F7F9', borderColor: '#E6EDF1' }}
    >
      <span
        className="inline-flex items-center justify-center w-6 h-6 rounded-md"
        style={{ backgroundColor: '#E6EDF1', color: BRAND }}
      >
        <Icon size={13} />
      </span>
      <h3
        className="text-[12px] font-bold uppercase tracking-wide m-0"
        style={{ color: BRAND }}
      >
        {title}
      </h3>
    </div>
    <div className="px-4 py-3">{children}</div>
  </div>
);

const InfoGrid = ({ items }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
    {items.map((it, i) => (
      <div key={i} className={`min-w-0 ${it.span === 2 ? 'col-span-2' : ''}`}>
        <p
          className="text-[10px] uppercase tracking-wide font-semibold m-0 mb-0.5"
          style={{ color: '#7A8B95' }}
        >
          {it.label}
        </p>
        <div
          className={`text-[13px] break-words ${
            it.mono ? 'font-mono text-xs' : ''
          }`}
          style={{ color: '#1F2A33' }}
        >
          {it.value || '—'}
        </div>
      </div>
    ))}
  </div>
);

const MoneyTile = ({ label, value, highlight }) => (
  <div
    className="rounded-lg border px-3 py-2"
    style={{
      backgroundColor: highlight ? '#E6F4EC' : '#F4F7F9',
      borderColor: highlight ? '#B6DFC8' : '#E6EDF1',
    }}
  >
    <p
      className="text-[10px] uppercase tracking-wide font-semibold m-0"
      style={{ color: '#7A8B95' }}
    >
      {label}
    </p>
    <p
      className="text-[13px] font-bold mt-0.5 m-0"
      style={{ color: highlight ? '#1E7A4A' : BRAND }}
    >
      {formatCurrency(value)}
    </p>
  </div>
);

const MiniRow = ({ label, value }) => (
  <div className="min-w-0">
    <p
      className="text-[10px] uppercase tracking-wide font-semibold m-0"
      style={{ color: '#7A8B95' }}
    >
      {label}
    </p>
    <p className="text-[12px] m-0 truncate" style={{ color: '#1F2A33' }}>
      {value || '—'}
    </p>
  </div>
);

/* ---------------- Main Component ---------------- */
function ViewAllAdminHISClientList() {
  const { globalSearch } = useKAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const navigate = useNavigate();

const location = useLocation();
const type = location.state?.type;


  /* ------------- Fetch ------------- */
  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAlldetailsAllClients(type);
      setClients(res?.isSuccess && Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('error', err);
      setError('Failed to load clients. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ------------- Global Search ------------- */
  const filtered = useMemo(() => {
    const g = (globalSearch || '').toLowerCase().trim();
    if (!g) return clients;

    return clients.filter((c) => {
      const fields = [
        c.clientName,
        c.contactPersonName,
        c.contactPersonMobile,
        c.billingContact,
        c.contactPersonEmail,
        c.gstinNumber,
        c.type,
      ]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());
      return fields.some((f) => f.includes(g));
    });
  }, [clients, globalSearch]);

  /* ------------- Close menu on outside click ------------- */
  useEffect(() => {
    const close = () => setOpenMenu(null);
    if (openMenu !== null) {
      document.addEventListener('click', close);
      return () => document.removeEventListener('click', close);
    }
  }, [openMenu]);

  /* ------------- Columns ------------- */
  const columns = [
    { key: 'index', label: '#', align: 'text-center', w: 'w-[60px]' },
    { key: 'clientName', label: 'Client Name', align: 'text-left', w: 'w-[240px]' },
    { key: 'contactPersonName', label: 'Contact Person', align: 'text-left', w: 'w-[180px]' },
    { key: 'contactPersonMobile', label: 'Mobile', align: 'text-left', w: 'w-[220px]' },
    { key: 'contactPersonEmail', label: 'Email', align: 'text-left', w: 'w-[260px]' },
    { key: 'gstinNumber', label: 'GSTIN', align: 'text-left', w: 'w-[200px]' },
    { key: 'type', label: 'Type', align: 'text-center', w: 'w-[100px]' },
    { key: 'actions', label: 'Actions', align: 'text-center', w: 'w-[90px]' },
  ];

  /* ------------- Render ------------- */
  return (
    <div className=" min-h-screen font-sans text-gray-800">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">

  <div className="flex items-center gap-3">
    
    {/* Back Button */}
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="inline-flex items-center justify-center w-9 h-9 rounded-full pointer border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
      title="Go Back"
    >
      <FiArrowLeft size={17} />
    </button>

    <div>
      <h1 className="text-md font-bold m-0 uppercase">
        {type} Clients
      </h1>

      <p className="text-sm text-gray-500 mt-1">
        Showing{" "}
        <span className="font-semibold">
          {filtered.length}
        </span>{" "}
        client
        {filtered.length !== 1 ? "s" : ""}

        {globalSearch && (
          <>
            {" "}· filtered by "
            <span className="font-semibold">
              {globalSearch}
            </span>
            "
          </>
        )}
      </p>
    </div>
  </div>

  {/* Refresh */}
  <button
    onClick={fetchClients}
    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#042E41] hover:bg-[#021d29] text-white text-sm font-semibold transition-colors"
  >
    <FiRefreshCw size={14} />
    Refresh
  </button>

</div>

      {/* Scrollable Table with Sticky Header */}
      <div className="bg-white rounded-xl shadow-sm ring-1 ring-gray-200 overflow-auto max-h-[70vh]">
        {loading ? (
          <div className="p-16 text-center text-gray-500 text-sm">Loading clients...</div>
        ) : error ? (
          <div className="p-16 text-center text-red-600 text-sm">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-gray-500 text-sm">
            No clients match your search.
          </div>
        ) : (
          <table className="w-full text-sm border-separate border-spacing-0">
            <colgroup>
              {columns.map((c) => (
                <col key={c.key} className={c.w} />
              ))}
            </colgroup>

            <thead className="sticky top-0 z-10">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`sticky top-0 z-10 bg-white px-4 py-4 text-sm font-bold text-gray-900 border-b border-gray-200 whitespace-nowrap ${col.align}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map((c, idx) => (
                <tr
                  key={c.clientId ?? idx}
                  onClick={() => setSelectedClient(c)}
                  className="border-b border-gray-100 hover:bg-blue-50/40 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-4 text-center text-gray-500">{idx + 1}</td>

                  <td className="px-4 py-4">
                    <span className="textColor font-semibold">
                      {c.clientName?.trim() || '—'}
                    </span>
                  </td>

                  <td className="px-4 py-4">{c.contactPersonName?.trim() || '—'}</td>

                  <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                    {c.contactPersonMobile ? (
                      <a
                        href={`tel:${c.contactPersonMobile}`}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-200 rounded-lg text-gray-800 text-[13px] font-medium hover:bg-gray-300 transition-colors"
                      >
                        <FiPhone size={14} className="text-green-600" />
                        {formatPhone(c.contactPersonMobile)}
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>

                  <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                    {c.contactPersonEmail ? (
                      <a
                        href={`mailto:${c.contactPersonEmail}`}
                        className="inline-flex items-center gap-2 text-gray-800 text-[13px] hover:text-blue-600"
                      >
                        <FiMail size={14} className="text-gray-500" />
                        {c.contactPersonEmail}
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>

                  <td className="px-4 py-4 font-mono text-xs">
                    {c.gstinNumber || '—'}
                  </td>

                  <td className="px-4 py-4 text-center">
                    <span className="inline-block px-3 py-1 uppercase bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold lowercase">
                      {c.type || '—'}
                    </span>
                  </td>

                  <td
                    className="px-4 py-4 text-center relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenu(openMenu === c.clientId ? null : c.clientId);
                      }}
                      className="p-1.5 rounded-md pointer text-gray-500 hover:bg-gray-100 inline-flex items-center"
                    >
                      <FiMoreVertical size={18} />
                    </button>
                    {openMenu === c.clientId && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-full right-3 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[140px] p-1 text-left"
                      >
                        <button
                          onClick={() => {
                            setSelectedClient(c);
                            setOpenMenu(null);
                          }}
                          className="block w-full text-left px-3 py-2 text-[13px] rounded-md hover:bg-gray-100"
                        >
                          View Details
                        </button>
                        <button className="block w-full text-left px-3 py-2 text-[13px] rounded-md hover:bg-gray-100">
                          Edit
                        </button>
                        <button className="block w-full text-left px-3 py-2 text-[13px] rounded-md text-red-600 hover:bg-red-50">
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Details Modal — using your shared Modal component */}
      <Modal
        isOpen={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        title={selectedClient?.clientName?.trim() || 'Client Details'}
        subtitle={
          selectedClient
            ? `Client ID: #${selectedClient.clientId}${
                selectedClient.type ? ` · ${selectedClient.type.toUpperCase()}` : ''
              }`
            : ''
        }
        maxWidth="max-w-5xl"
      >
        <ClientDetailsContent client={selectedClient} />
      </Modal>
    </div>
  );
}

export default ViewAllAdminHISClientList;