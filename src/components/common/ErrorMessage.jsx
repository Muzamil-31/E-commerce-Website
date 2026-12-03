function ErrorMessage({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="text-center py-16 px-6">
      <h2 className="text-xl font-bold">Unable to Load Data</h2>

      <p className="text-gray-500 mt-3">{message}</p>

      {onRetry && (
        <button
          onClick={() => onRetry()}
          className="bg-black text-white px-6 py-2 rounded-lg mt-5 cursor-pointer"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
