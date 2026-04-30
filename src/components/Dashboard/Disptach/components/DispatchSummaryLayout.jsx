const DispatchSummaryLayout = ({ summaryData }) => {
  return (
    <div className="flex justify-center gap-8 flex-wrap">
      {summaryData.length === 0 ? (
        <p className="text-gray-500">No data available</p>
      ) : (
        summaryData.map((item, index) => (
          <div
            key={index}
            className="bg-[#f1f518] hover:bg-yellow-400 
                           transition-all duration-300 
                           shadow-md hover:shadow-xl 
                           rounded-xl px-5 py-5 
                           text-center w-[500px] font-sans"
          >
            <p className="text-gray-800 font-bold">
              {item.type} -
              <span className="font-bold ml-1 text-lg">{item.qty}</span>
            </p>
          </div>
        ))
      )}
    </div>
  );
};

export default DispatchSummaryLayout;
