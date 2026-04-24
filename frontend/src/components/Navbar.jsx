export default function Navbar({ setPage }) {
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-black/30 backdrop-blur-md border-b border-gray-700">
      
      <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
        Influencer Platform
      </h1>

      <div className="flex gap-4">
        <button
          onClick={() => setPage("dashboard")}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 hover:scale-105 transition duration-300 shadow-md"
        >
          Dashboard
        </button>

        <button
          onClick={() => setPage("profile")}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition duration-300 shadow-md"
        >
          Creator
        </button>
      </div>
    </div>
  );
}