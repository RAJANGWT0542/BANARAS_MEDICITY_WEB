import React, { useEffect, useState } from 'react';
import UserDashboard from '../Kaizen/user/UserDashboard';
import { getCaseDetailsApi } from '../../Api/kaizen';
import { useKAuth } from '../../hook/KAuthContext';

function Khome() {
  return (
    <div>
      <UserDashboard />
    </div>
  );
}

export default Khome;
