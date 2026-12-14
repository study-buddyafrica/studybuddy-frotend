import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FHOST } from '@/lib/authHelpers';
import DashboardPageShell from '@/components/layout/DashboardPageShell';
import { formatEATDateTime } from '@/utils/dateUtils';

const UpcomingLessons = ({ userInfo }: any) => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await axios.get(`${FHOST}/lessons/api/bookings/student/${userInfo?.id}`);
        setBookings(response.data);
      } catch (_error: any) {
        setError('Failed to fetch bookings.');
      }
    };

    fetchBookings();
  }, [userInfo?.id]);

  return (
    <DashboardPageShell
      title="Upcoming Classes"
      subtitle="Your scheduled lessons and booking statuses"
    >
      {error && <p className="text-red-500 text-center">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookings.length === 0 ? (
          <div className="col-span-3 text-center text-lg text-gray-500">
            No upcoming lessons.
          </div>
        ) : (
          bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-lg shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              <div className="p-6">
                <h2 className="text-xl font-semibold text-indigo-600">{booking.teacher_name}</h2>
                <p className="text-gray-500 mt-2">{formatEATDateTime(booking.scheduled_start || booking.session_datetime)}</p>
                <div className="flex justify-between items-center mt-4">
                  <p className="text-sm text-gray-700">Status: {booking.status}</p>
                  <p className="text-sm text-gray-700">Cost: KES {booking.cost}</p>
                </div>
                <div className="mt-4 text-sm text-gray-500">
                  <p>Booked At: {formatEATDateTime(booking.booked_at)}</p>
                </div>
              </div>
              <div className="px-6 py-3 bg-indigo-600 text-white rounded-b-lg flex justify-center text-center">
                 <p className="text-sm border-2 w-fit border-green-500 rounded-lg p-2 cursor-pointer">{booking.status}</p>

              </div>
            </div>
          ))
        )}
      </div>
    </DashboardPageShell>
  );
};

export default UpcomingLessons;
