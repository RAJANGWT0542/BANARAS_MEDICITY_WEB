import React, { useState } from 'react'
import { addCategoryApi } from '../../../Api/kaizen'
import { useKAuth } from '../../../hook/KAuthContext'
import { toast } from 'react-toastify'

function AddCategory({onClose,onSelect}) {
    const [categoryName,setCategoryName] = useState("")
    const {refreshApp} = useKAuth()

    const handleCreateCategory=async(e)=>{
        e.preventDefault()
        if(!categoryName){
            toast.error("Please enter category name")
            return
        }
         const payload={
            categoryName:categoryName
        }
        try {
            const response = addCategoryApi(payload)
            toast.success("Category added successfully")
            refreshApp()
            onSelect(response?.data)
            onClose()
        } catch (error) {
            toast.error("Error while adding category")
        }
        if(!categoryName){
            toast.error("Please enter category name")
            return
        }
       
        onSelect(payload)
        onClose()
    }

  return (
    <div>
  <form onSubmit={handleCreateCategory}>
    <div className="flex justify-between">
      {/* Header if needed */}
    </div>

    <div className="mt-6 flex gap-4">
      <div className="flex gap-1 w-full">
        <input
          type="text"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          placeholder="Enter category name"
          className="border inputBox p-2 w-full"
        />
      </div>
    </div>

    <div className="flex gap-3 mt-4">
      <button
        type="submit"
        className="border p-2 addButton"
      >
        Create Category
      </button>
    </div>
  </form>
</div>
  )
}

export default AddCategory