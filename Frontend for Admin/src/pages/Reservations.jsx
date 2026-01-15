import { useState, useEffect } from 'react';
import { getReservations } from '../services/api';
import { Search, Calendar, Users, Home, RefreshCw, Filter, Clock, Package } from 'lucide-react';

function Reservations() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        userName: '',
        roomName: '',
        status: '',
        date: '',
        amenities: ''
    });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            setLoading(true);
            const response = await getReservations();
            setReservations(response.data);
        } catch (error) {
            showToast('Failed to fetch reservations', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message, type = 'success') => {
        // Simulated toast functionality
        console.log(`${type}: ${message}`);
    };

    const handleReset = () => {
        setFilters({ userName: '', roomName: '', status: '', date: '', amenities: '' });
    };

    const filteredReservations = reservations.filter(reservation => {
        const matchesUser = reservation.user.name.toLowerCase().includes(filters.userName.toLowerCase());
        const matchesRoom = reservation.room.name.toLowerCase().includes(filters.roomName.toLowerCase());
        const matchesStatus = filters.status === '' || reservation.status === filters.status;

        let matchesDate = true;
        if (filters.date) {
            const filterDate = new Date(filters.date).toDateString();
            const startDate = new Date(reservation.startTime).toDateString();
            matchesDate = filterDate === startDate;
        }

        let matchesAmenities = true;
        if (filters.amenities) {
            matchesAmenities = reservation.amenities &&
                reservation.amenities.toLowerCase().includes(filters.amenities.toLowerCase());
        }

        return matchesUser && matchesRoom && matchesStatus && matchesDate && matchesAmenities;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'confirmed': return 'bg-purple-100 text-purple-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    // Format amenities as pills
    const formatAmenities = (amenities) => {
        if (!amenities) return null;

        return amenities.split(',').map((amenity, index) => (
            <span
                key={index}
                className="inline-block bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded-full mr-1 mb-1"
            >
                {amenity.trim()}
            </span>
        ));
    };

    return (
        <div className="mx-auto px-4 py-4 bg-purple-50 rounded-xl min-h-screen">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-purple-900 flex items-center">
                    <Clock className="mr-2 h-6 w-6 text-purple-600" />
                    Reservations Management
                </h1>
                <button
                    onClick={fetchReservations}
                    className="flex items-center px-5 py-2 bg-gradient-to-r from-purple-800 to-purple-500 text-white rounded-md hover:from-purple-500 hover:to-purple-800 transition-all shadow-md"
                >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-md mb-6 border-2 border-purple-100 overflow-hidden">
                <div className="p-4 border-b border-purple-100 flex justify-between items-center">
                    <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg w-full md:w-auto">
                        <Search className="h-5 w-5 text-purple-400 mr-2" />
                        <input
                            type="text"
                            placeholder="Search all reservations..."
                            className="bg-gray-50 p-1 outline-none w-full"
                            value={filters.userName || filters.roomName}
                            onChange={(e) => {
                                const value = e.target.value;
                                setFilters({ ...filters, userName: value, roomName: value });
                            }}
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center px-4 py-2 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-50 transition-all ml-2"
                    >
                        <Filter className="h-4 w-4 mr-2" />
                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                    </button>
                </div>

                {showFilters && (
                    <div className="p-5 bg-purple-50 grid grid-cols-1 md:grid-cols-5 gap-4 border-b border-purple-100">
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600 mb-1 font-medium">User</label>
                            <div className="relative">
                                <Users className="absolute left-3 top-2.5 h-4 w-4 text-purple-400" />
                                <input
                                    type="text"
                                    placeholder="Filter by user..."
                                    className="p-2 pl-9 border border-purple-200 rounded-lg w-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                    value={filters.userName}
                                    onChange={(e) => setFilters({ ...filters, userName: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600 mb-1 font-medium">Room</label>
                            <div className="relative">
                                <Home className="absolute left-3 top-2.5 h-4 w-4 text-purple-400" />
                                <input
                                    type="text"
                                    placeholder="Filter by room..."
                                    className="p-2 pl-9 border border-purple-200 rounded-lg w-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                    value={filters.roomName}
                                    onChange={(e) => setFilters({ ...filters, roomName: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600 mb-1 font-medium">Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-purple-400" />
                                <input
                                    type="date"
                                    className="p-2 pl-9 border border-purple-200 rounded-lg w-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                    value={filters.date}
                                    onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600 mb-1 font-medium">Status</label>
                            <select
                                className="p-2 border border-purple-200 rounded-lg w-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                value={filters.status}
                                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            >
                                <option value="">All statuses</option>
                                <option value="completed">Completed</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600 mb-1 font-medium">Amenities</label>
                            <div className="relative">
                                <Package className="absolute left-3 top-2.5 h-4 w-4 text-purple-400" />
                                <input
                                    type="text"
                                    placeholder="Filter by amenities..."
                                    className="p-2 pl-9 border border-purple-200 rounded-lg w-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                    value={filters.amenities}
                                    onChange={(e) => setFilters({ ...filters, amenities: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="md:col-span-5 flex justify-end">
                            <button
                                onClick={handleReset}
                                className="text-purple-600 hover:text-purple-800 font-medium flex items-center"
                            >
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Reset filters
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
                </div>
            ) : filteredReservations.length === 0 ? (
                <div className="bg-white p-10 rounded-xl shadow-md text-center border-2 border-purple-100">
                    <div className="flex justify-center mb-4">
                        <svg className="w-16 h-16 text-purple-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-600 text-lg mb-2">No reservations found matching your filters.</p>
                    <button
                        onClick={handleReset}
                        className="mt-4 text-white bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-2 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-md flex items-center mx-auto"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Clear filters
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-purple-100">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-purple-100">
                            <thead className="bg-purple-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-purple-800 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-purple-800 uppercase tracking-wider">Room</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-purple-800 uppercase tracking-wider">Title</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-purple-800 uppercase tracking-wider">Start Time</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-purple-800 uppercase tracking-wider">End Time</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-purple-800 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-purple-800 uppercase tracking-wider">Amenities</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-purple-100">
                                {filteredReservations.map(reservation => (
                                    <tr key={reservation.id} className="hover:bg-purple-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-medium text-purple-900">{reservation.user.name}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-gray-900">{reservation.room.name}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-900 max-w-xs truncate">{reservation.title}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-gray-600 flex items-center">
                                                <svg className="w-4 h-4 mr-1 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                {new Date(reservation.startTime).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-gray-600 flex items-center">
                                                <svg className="w-4 h-4 mr-1 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {new Date(reservation.endTime).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(reservation.status)}`}>
                                                {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap">
                                                {reservation.amenities ? formatAmenities(reservation.amenities) : (
                                                    <span className="text-gray-400 text-sm italic">None</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="bg-purple-50 px-6 py-4 border-t border-purple-100">
                        <div className="text-purple-700 text-sm font-medium flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Showing {filteredReservations.length} of {reservations.length} reservations
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Reservations;