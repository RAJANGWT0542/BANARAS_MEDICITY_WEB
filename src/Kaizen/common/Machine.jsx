import React, { useEffect, useState } from 'react'
import LabMachineList from './LabMachineList'
import LabMachineForm from './LabMachineForm'
import { useKAuth } from '../../../hook/KAuthContext'
import { getMachineIntegrationdataApi } from '../../../Api/kaizen'

function Machine() {
    const [labMachineMapData, setLabMachineMapData] = useState([]);
  
  const {refreshKey} = useKAuth()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])


    useEffect(() => {
      handleMachineIntegration();
    }, [refreshKey]);
  
    const handleMachineIntegration = async () => {
      try {
        const response = await getMachineIntegrationdataApi();
        console.log("machine integration response:", response);
        setLabMachineMapData(response?.data || []);
      } catch (error) {
        console.log("machine integration error:", error);
      }
    };
  

  return (
    <div className='flex flex-col justify-center items-center gap-2'>
      {labMachineMapData.length>0&&<div className='borderAll w-full '>
        <LabMachineList labMachineMapData={labMachineMapData} />
      </div>}
      <div className='w-full borderAll'>
        <LabMachineForm />
      </div>
    </div>
  )
}

export default Machine