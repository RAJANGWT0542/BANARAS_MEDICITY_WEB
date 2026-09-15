import React from 'react'
import MyActiveCases from '../user/MyActiveCases'
import CreateCase from '../user/CreateCase'

function CaseMaster() {
  return (
    <div>
        <div className='borderAll overflow-y-auto hide-scrollbar'>
            <MyActiveCases/>
        </div>
        <div className='borderAll overflow-y-auto hide-scrollbar mt-2'>
            <CreateCase/>
        </div>
       
    </div>
  )
}

export default CaseMaster