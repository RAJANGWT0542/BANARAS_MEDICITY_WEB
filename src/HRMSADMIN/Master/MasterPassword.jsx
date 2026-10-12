import React, { useState } from 'react';
import { saveUpadteMasterPasswordApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';

function MasterPassword() {
    const {user} = useAuth()
    const [password,setPassword] = useState(null)
    const [loading,setLoading] = useState(false)
    
  const handleUpadtePasswordapi = async () => {
    if(password.length<6){
        return toast.error("Password must be at least 6 characters long")
    }
    setLoading(true)
    const payload={
      password:password,
      createdBy:user?.UserId
    }
    try {
      const res = await saveUpadteMasterPasswordApi(payload);
      console.log("ress",res);
      if(res?.Success){
        toast.success(res?.Message||"Master Password Updated")
        setPassword(null)
      }
      else{
        toast.error(res?.Message||"Master Password Not Updated")
      }
    } catch (error) {
      toast.error("Master Password Not Updated")
    }
    finally{
        setLoading(false)
    }
  };

  return (
    <div className="flex w-full  items-center justify-center">
      <div className="w-[450px]  p-8 rounded-xl border">
        <h2 className="text-center text-2xl font-semibold mb-2 textColor">
          Master Access Required
        </h2>
        <p className="text-center text-gray-400 text-[10px] mb-6">
          Only authorized personnel should proceed.
        </p>

        <div className="relative mb-4">
          <input
            id="master-password-input"
            type="password"
            placeholder="Enter Master Password"
            className="w-full inputBox px-4"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            maxLength={20}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            onClick={(e) => {
              const input = document.getElementById('master-password-input');
              input.type = input.type === 'password' ? 'text' : 'password';
              e.currentTarget.innerHTML = input.type === 'password' ? '👁️' : '🙈';
            }}
          >
            👁️
          </button>
        </div>

        <button
        disabled={loading}
          type="button"
          onClick={() => {
            handleUpadtePasswordapi()
          }}
          className="w-full addButton py-2"
        >
          {loading? "Loading...": "Confirm Access"}
        </button>
      </div>
    </div>
  );
}

export default MasterPassword;
