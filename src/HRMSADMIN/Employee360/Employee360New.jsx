import React, { useEffect, useState } from 'react'
import { getAllEmployeeListApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

function Employee360() {
    const {user} = useAuth()
    const CompanyId = user?.CompanyId
    const BranchId = user?.BranchId
    const [employees, setEmployees] = useState([]);
    const [employeesLoading, setEmployeesLoading] = useState(false);

    useEffect(()=>{
    fetchEmployees(CompanyId, BranchId)
    },[CompanyId, BranchId])

    const fetchEmployees = async (compId, brId) => {
          try {
            setEmployeesLoading(true);
            const payload = {
              companyId: Number(compId),
              branchIds: String(brId),
            };
            const response = await getAllEmployeeListApi(payload);
            if (response?.status === 1) {
              setEmployees(response.data || []);
            } else {
              setEmployees([]);
            }
          } catch (error) {
            console.error('Error fetching employees for department head:', error);
            setEmployees([]);
          } finally {
            setEmployeesLoading(false);
          }
        };
  return (
    <div>Employee360</div>
  )
}

export default Employee360