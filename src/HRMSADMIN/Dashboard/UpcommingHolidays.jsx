import React, { useEffect, useState } from 'react'
import { getUpcomingHolidays } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { Calendar, ChevronRight, Gift, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

function UpcomingHolidays() {
    const { user } = useAuth()
    const [loading, setLoading] = useState(false)
    const [upcomingHolidays, setUpcomingHolidays] = useState([])

    useEffect(() => {
        getUpcomingHolidaysApi()
    }, [])

    const getUpcomingHolidaysApi = async () => {
        setLoading(true);
        try {
            const payload = {
                companyId: user?.CompanyId,
                branchId: user?.BranchId || 1,
            };
            const response = await getUpcomingHolidays(payload);
            // console.log('Upcoming Holidays API Response:', response);
            if (response?.status === 1) {
                setUpcomingHolidays(response?.data || []);
            } else {
                setUpcomingHolidays([]);
            }
        } catch (error) {
            console.error('Error fetching holidays:', error);
            setUpcomingHolidays([]);
        } finally {
            setLoading(false);
        }
    };

    // Format date to display in a more readable format
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });
    };

    // Get day name from date
    const getDayName = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'long' });
    };

    // Get holiday icon based on type
    const getHolidayIcon = (type) => {
        const typeMap = {
            'Public': '🏛️',
            'National': '🇮🇳',
            'Festival': '🎉',
            'Religious': '🕯️'
        };
        return typeMap[type] || '📅';
    };

    // Get color based on holiday type
    const getHolidayColor = (type) => {
        const colorMap = {
            'Public': 'bg-[#042E41]/10 text-[#042E41] border-[#042E41]',
            'National': 'bg-green-50 text-green-700 border-green-200',
            'Festival': 'bg-purple-50 text-purple-700 border-purple-200',
            'Religious': 'bg-orange-50 text-orange-700 border-orange-200'
        };
        return colorMap[type] || 'bg-gray-50 text-gray-700 border-gray-200';
    };

    return (
        <div className='rounded-xl bg-white overflow-hidden mt-2'>
            {/* Header */}
            <div className='flex flex-row justify-between items-center px-5 py-4 border-b border-blue-100/50 bg-white/50 backdrop-blur-sm'>
                <div className='flex items-center gap-2'>
                    <div className='p-1.5 bgColor rounded-lg'>
                        <Calendar className='w-4 h-4 text-white' />
                    </div>
                    <h2 className='text-sm font-semibold text-gray-800'>Upcoming Holidays</h2>
                    {upcomingHolidays.length > 0 && (
                        <span className='ml-2 px-2 py-0.5 bg-[#042E41]/10 textColor text-xs rounded-full font-medium'>
                            {upcomingHolidays.length}
                        </span>
                    )}
                </div>
                <Link 
                to='/all-upcomming-holidays'
                    className='flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors duration-200 group'
                >
                    <span>View All</span>
                    <ChevronRight className='w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200' />
                </Link>
            </div>

            {/* Loading State */}
            {loading && (
                <div className='flex justify-center items-center py-8'>
                    <div className='flex gap-1'>
                        <div className='w-2 h-2 bg-[#042E41]/10 rounded-full animate-bounce' style={{ animationDelay: '0s' }}></div>
                        <div className='w-2 h-2 bg-[#042E41]/10 rounded-full animate-bounce' style={{ animationDelay: '0.2s' }}></div>
                        <div className='w-2 h-2 bg-[#042E41]/10 rounded-full animate-bounce' style={{ animationDelay: '0.4s' }}></div>
                    </div>
                </div>
            )}

            {/* Holidays List */}
            {!loading && (
                <div className='divide-y divide-blue-50/80'>
                    {upcomingHolidays && upcomingHolidays.length > 0 ? (
                        upcomingHolidays.map((item, index) => {
                            const isLast = index === upcomingHolidays.length - 1;
                            const holidayDate = item?.HolidayDate || item?.Date;
                            const dayName = item?.DayName || getDayName(holidayDate);
                            const holidayName = item?.HolidayName || item?.Name;
                            const holidayType = item?.HolidayType || item?.Type || 'Public';
                            
                            return (
                                <div 
                                    key={index} 
                                    className={`px-5 py-3.5 hover:bg-white/60 transition-colors duration-200 ${isLast ? 'rounded-b-xl' : ''}`}
                                >
                                    <div className='flex items-center justify-between'>
                                        {/* Left Section - Date & Day */}
                                        <div className='flex items-center gap-4'>
                                            <div className='flex flex-col items-center justify-center min-w-[44px]'>
                                                <span className='text-lg font-bold text-gray-800 leading-none'>
                                                    {holidayDate ? new Date(holidayDate).getDate() : '--'}
                                                </span>
                                                <span className='text-[10px] font-medium text-gray-500 uppercase tracking-wide mt-0.5'>
                                                    {holidayDate ? new Date(holidayDate).toLocaleDateString('en-US', { month: 'short' }) : ''}
                                                </span>
                                            </div>
                                            <div className='flex flex-col'>
                                                <p className='text-xs font-medium text-gray-500 uppercase tracking-wide'>
                                                    {dayName || 'Upcoming'}
                                                </p>
                                                <p className='text-sm font-semibold text-gray-800 leading-tight'>
                                                    {holidayName || 'Holiday'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Right Section - Type Badge */}
                                        <div className='flex items-center gap-2'>
                                            <span className={`px-3 py-1 text-[10px] font-medium rounded-full border ${getHolidayColor(holidayType)}`}>
                                                <span className='mr-1'>{getHolidayIcon(holidayType)}</span>
                                                {holidayType}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className='flex flex-col items-center justify-center py-10 px-4'>
                            <div className='w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-3'>
                                <Gift className='w-6 h-6 text-blue-300' />
                            </div>
                            <p className='text-sm text-gray-500 font-medium'>No upcoming holidays</p>
                            <p className='text-xs text-gray-400 mt-1'>Check back later for updates</p>
                        </div>
                    )}
                </div>
            )}

            {/* Footer - Quick summary */}
            {!loading && upcomingHolidays && upcomingHolidays.length > 0 && (
                <div className='px-5 py-3 bg-gradient-to-r from-blue-50/30 to-indigo-50/30 border-t border-blue-100/30'>
                    <div className='flex items-center justify-between text-xs'>
                        <span className='text-gray-500'>
                            Next holiday in <span className='font-semibold text-gray-700'>
                                {upcomingHolidays[0]?.HolidayDate || upcomingHolidays[0]?.Date ? 
                                    Math.ceil((new Date(upcomingHolidays[0]?.HolidayDate || upcomingHolidays[0]?.Date) - new Date()) / (1000 * 60 * 60 * 24))
                                    : '--'
                                } days
                            </span>
                        </span>
                        <span className='text-gray-400'>
                            Total {upcomingHolidays.length} holidays
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UpcomingHolidays;