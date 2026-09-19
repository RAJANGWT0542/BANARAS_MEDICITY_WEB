
import React from "react";
import logo from '../../assets/logo.jpg'

const AttendanceHeader = ({
  title = "Employee Attendance Sheet",
  subtitle = "(Department Wise)",
  month = "",
  location = "",
}) => {
  return (
    <header className="w-full bg-white">
      <div className="grid grid-cols-1 items-center px-3 pt-2 lg:grid-cols-[285px_1fr_285px] lg:px-4">
        <div className="flex items-center justify-center lg:justify-start">
          <div className="flex items-center ">
            <div className="">
             <img src={logo} alt="logo" />
            </div>
          </div>
        </div>

        {/* ================= CENTER : TITLE ================= */}
        <div className="flex justify-center">
          <div className="w-full max-w-[455px] bg-[#063b67] px-4 py-[7px] text-center">

            <h1 className="text-[22px] font-bold leading-[25px] text-white sm:text-[27px]">
              {title}
            </h1>

            <p className="mt-[1px] text-[15px] font-normal leading-[18px] text-white sm:text-[18px]">
              {subtitle}
            </p>

          </div>
        </div>
      </div>
    </header>
  );
};

export default AttendanceHeader;