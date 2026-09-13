import React from 'react';

function ViewMeetings({ meeting }) {
  console.log(meeting);

  if (!meeting) {
    return <div className="text-gray-500">No meeting data available.</div>;
  }

  const {
    title,
    agenda,
    status,
    location,
    date,
    startTime,
    endTime,
    duration,
    attendees,
    organizerName,
    createdBy,
    priority,
    type,
    occuring,
    clientName,
    createdAt,
    updatedAt,
  } = meeting;

  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'N/A';

  const attendeeList = attendees ? attendees.split(',') : [];

  const statusColor = {
    scheduled: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    completed: 'bg-green-50 text-green-700 ring-green-600/20',
    cancelled: 'bg-red-50 text-red-700 ring-red-600/20',
    pending: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
  };

  return (
    <div className="">
      {/* Header */}
      <div className="border-b border-gray-100 px-6 ">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
              statusColor[status?.toLowerCase()] || 'bg-gray-50 text-gray-700 ring-gray-600/20'
            }`}
          >
            {status}
          </span>
          <span className="inline-flex items-center rounded-full bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-600/20">
            {type}
          </span>
          <span className="inline-flex items-center rounded-full bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-600/20">
            {priority}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="divide-y divide-gray-100">
        {/* Agenda */}
        <div className=" px-2 py-2 flex flex-row justify-start items-center gap-2 bg-[#042E41]/10 mt-1 rounded-xl">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Agenda:
          </h3>
          <p className=" text-sm text-gray-700">
            {agenda || 'No agenda provided.'}
          </p>
        </div>

        {/* Schedule */}
        <div className="px-6 py-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Schedule
          </h3>
          <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <div className='flex flex-row justify-start items-center gap-1'>
              <dt className="text-sm font-semibold text-gray-500">Date: </dt>
              <dd className="text-sm text-gray-900">{formattedDate}</dd>
            </div>
            <div className='flex flex-row justify-start items-center gap-1'>
              <dt className="text-sm font-semibold text-gray-500">Time: </dt>
              <dd className="text-sm text-gray-900">
                {startTime} – {endTime}
              </dd>
            </div>
            <div className='flex flex-row justify-start items-center gap-1'>
              <dt className="text-sm font-semibold text-gray-500">Duration: </dt>
              <dd className="text-sm text-gray-900">{duration} minutes</dd>
            </div>
            <div className='flex flex-row justify-start items-center gap-1'>
              <dt className="text-sm font-semibold text-gray-500">Occurrence: </dt>
              <dd className="text-sm text-gray-900">{occuring}</dd>
            </div>
          </dl>
        </div>

        {/* Location */}
        <div className="px-6 py-5 flex flex-row justify-start items-center gap-1">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Meeting Link:
          </h3>
          {location?.startsWith('http') ? (
            <a
              href={location}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
            >
              Join Meeting Link
              <svg
                className="ml-1 h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
          ) : (
            <p className="mt-2 text-sm text-gray-700">
              {location || 'No location specified.'}
            </p>
          )}
        </div>

        {/* Attendees */}
        <div className="px-6 py-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Attendees
          </h3>
          {attendeeList.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {attendeeList.map((person, idx) => (
                <li
                  key={idx}
                  className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
                >
                  {person.trim()}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-gray-500">No attendees listed.</p>
          )}
        </div>

        {/* Details */}
        <div className="px-6 py-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Details
          </h3>
          <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <div>
              <dt className="text-xs text-gray-500">Organizer</dt>
              <dd className="text-sm text-gray-900">{organizerName}</dd>
            </div>
            {clientName && (
              <div>
                <dt className="text-xs text-gray-500">Client</dt>
                <dd className="text-sm text-gray-900">{clientName}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-gray-500">Created By</dt>
              <dd className="text-sm text-gray-900">{createdBy}</dd>
            </div>
           <div className='flex flex-row justify-between items-center gap-2'>
             <div>
              <dt className="text-xs text-gray-500">Created At</dt>
              <dd className="text-sm text-gray-900">
                {new Date(createdAt).toLocaleString()}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-gray-500">Last Updated</dt>
              <dd className="text-sm text-gray-900">
                {new Date(updatedAt).toLocaleString()}
              </dd>
            </div>

           </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

export default ViewMeetings;