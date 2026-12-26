import React, { useEffect, useState } from "react";
import HeatMap from "@uiw/react-heat-map";

const generateActivityData = (startDate, endDate) => {
  const data = [];
  const currentDate = new Date(startDate);
  const end = new Date(endDate);

  while (currentDate <= end) {
    const count = Math.random() > 0.45 ? Math.floor(Math.random() * 12) : 0;
    if (count > 0) {
      data.push({
        date: currentDate.toISOString().split("T")[0],
        count,
      });
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return data;
};

const HeatMapProfile = () => {
  const [activityData, setActivityData] = useState([]);
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 6);
  const startStr = startDate.toISOString().split("T")[0];
  const endStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    setActivityData(generateActivityData(startStr, endStr));
  }, [startStr, endStr]);

  return (
    <div>
      <h3 style={{ marginBottom: 12 }}>Recent Contributions</h3>
      <HeatMap
        className="HeatMapProfile"
        style={{ width: "100%", minWidth: "560px", color: "#8b949e" }}
        value={activityData}
        weekLabels={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
        startDate={startDate}
        rectSize={14}
        space={3}
        rectProps={{ rx: 2.5 }}
        panelColors={{
          0: "#161b22",
          2: "#0e4429",
          5: "#006d32",
          8: "#26a641",
          11: "#39d353",
        }}
      />
    </div>
  );
};

export default HeatMapProfile;
