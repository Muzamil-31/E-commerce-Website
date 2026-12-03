import StatusMark from "./StatusMark";

function Loader({ message = "Loading..." }) {
  return (
    <div
      role="status"
      className="flex justify-center items-center min-h-[40vh]"
    >
      <StatusMark
        status="running"
        label={message}
        color="#171717"
        size={40}
        strokeWidth={2}
        fontSize={16}
        spinDuration={1000}
        arcLength={0.68}
        strike={false}
      />
    </div>
  );
}

export default Loader;
