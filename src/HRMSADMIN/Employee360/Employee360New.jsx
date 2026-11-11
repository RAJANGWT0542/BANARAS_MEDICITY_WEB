import React, { useEffect, useState } from 'react'
import { getAllEmployeeListApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

function Employee360() {
    const {user, selectedDepartmentIds, assignedDepartmentIds} = useAuth()
    const CompanyId = user?.CompanyId
    const BranchId = user?.BranchId
    const isAdmin = String(user?.RoleName || '').trim().toLowerCase() === 'admin';
    const effectiveDepartmentIds =
      selectedDepartmentIds || (isAdmin ? assignedDepartmentIds : null) || null;
    const [employees, setEmployees] = useState([]);
    const [employeesLoading, setEmployeesLoading] = useState(false);

    useEffect(()=>{
    fetchEmployees(CompanyId, BranchId, effectiveDepartmentIds)
    },[CompanyId, BranchId, effectiveDepartmentIds])

    const fetchEmployees = async (compId, brId, deptIds) => {
          try {
            setEmployeesLoading(true);
            const payload = {
              companyId: Number(compId),
              branchIds: String(brId),
              departmentIds: deptIds || null,
              roleName: user?.RoleName || null,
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