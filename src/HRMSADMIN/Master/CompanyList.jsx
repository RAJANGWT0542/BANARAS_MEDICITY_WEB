import React, { useEffect, useMemo, useState } from 'react';
import { getAllCompanyApi } from '../../../Api/hrms';
import Modal from '../../components/Modal';
import AddCompany from './AddCompany';
import { FiSearch, FiX } from 'react-icons/fi';

function CompanyList() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [addCompanyModal, setAddCompanyModal] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        getAllCompanyList();
    }, []);

    const getAllCompanyList = async () => {
        try {
            setLoading(true);
            const response = await getAllCompanyApi();
            if (response?.status === 1) {
                setCompanies(response.data || []);
            } else {
                setError(response?.message || 'Failed to fetch companies');
            }
        } catch (err) {
            console.log(err, 'error');
            setError('Something went wrong while fetching companies.');
        } finally {
            setLoading(false);
        }
    };

    const filteredCompanies = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return companies;

        return companies.filter(
            (c) =>
                c.CompanyName?.toLowerCase().includes(q) ||
                c.CompanyShortName?.toLowerCase().includes(q) ||
                c.Email?.toLowerCase().includes(q) ||
                c.PhoneNo?.toLowerCase().includes(q) ||
                c.City?.toLowerCase().includes(q) ||
                c.State?.toLowerCase().includes(q) ||
                c.GSTNo?.toLowerCase().includes(q) ||
                c.PANNo?.toLowerCase().includes(q) ||
                c.CINNo?.toLowerCase().includes(q)
        );
    }, [companies, search]);

    // Format date to readable format
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-40 text-slate-500 text-sm">
                Loading companies...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm">
                {error}
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
                <div>
                    <h1 className="text-lg font-bold text-[#042E41]">
                        Company List
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Total: {filteredCompanies.length} of {companies.length} company
                        {companies.length !== 1 ? 'ies' : ''}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {/* Search Bar */}
                    <div className="relative min-w-[240px]">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search company..."
                            className="w-full h-9 pl-9 pr-8 text-xs bg-gray-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042E41] focus:bg-white transition"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <FiX className="text-xs" />
                            </button>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setAddCompanyModal(true)}
                            className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition"
                        >
                            + Company
                        </button>
                        <button
                            onClick={getAllCompanyList}
                            className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition"
                        >
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-md">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">#</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Company Name</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Email/Phone</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">City</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">State</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Country</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">GST No</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">PAN No</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">CIN No</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Currency</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">FY Start</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">FY End</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredCompanies.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={15}
                                    className="px-4 py-8 text-center text-slate-400"
                                >
                                    No companies found.
                                </td>
                            </tr>
                        ) : (
                            filteredCompanies.map((company, index) => (
                                <tr
                                    key={company.CompanyId}
                                    className="hover:bg-slate-50 transition"
                                >
                                    <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                                    <td className="px-4 py-3 font-semibold text-[#042E41] whitespace-nowrap">
                                        {company.CompanyName || '-'}
                                        {company.CompanyShortName && (
                                            <span className="ml-2 text-xs text-slate-400">
                                                ({company.CompanyShortName})
                                            </span>
                                        )}
                                    </td>
                                    {/* <td className="px-4 py-3 text-slate-700">
                                        {company.CompanyCode || '-'}
                                    </td> */}
                                    <td className="px-4 py-3 text-slate-700">
                                        <span> {company.Email || '-'}</span>
                                        <span>  {company.PhoneNo || '-'}</span>
                                       
                                    </td>
                                    {/* <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                                        {company.PhoneNo || '-'}
                                    </td> */}
                                    <td className="px-4 py-3 text-slate-700">
                                        {company.City || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {company.State || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {company.Country || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {company.GSTNo || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {company.PANNo || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {company.CINNo || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                        {company.Currency || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                                        {formatDate(company.FinancialYearStart)}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                                        {formatDate(company.FinancialYearEnd)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${
                                                company.IsActive
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}
                                        >
                                            {company.IsActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <Modal
            isOpen={addCompanyModal}
            onClose={() => setAddCompanyModal(false)}
            maxWidth='max-w-5xl'
            title="Add New Company"
            subtitle=''
            >
               <AddCompany onClose={()=>{getAllCompanyList(),setAddCompanyModal(false)}}/>
            </Modal>
        </div>
    );
}

export default CompanyList;