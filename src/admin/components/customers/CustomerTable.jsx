import { Link } from "react-router-dom";
import { formatPrice } from "../../../utils/formatPrice";

function CustomerTable({ customers = [] }) {
  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl overflow-x-auto"
    >
      <table className="w-full text-left whitespace-nowrap">
        <thead className="bg-gray-100 text-sm">
          <tr>
            <th className="p-4">Customer</th>
            <th className="p-4">Role</th>
            <th className="p-4">Total Orders</th>
            <th className="p-4">Total Spent</th>
            <th className="p-4">Joined Date</th>
            <th className="p-4">Action</th>
          </tr>
        </thead>

        <tbody>
          {customers.map((customer) => (
            <tr
              key={customer.id}
              className="border-b border-gray-100
              hover:bg-gray-50"
            >
              {/* Customer */}
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 bg-gray-100
                    rounded-full flex items-center
                    justify-center font-bold text-lg"
                  >
                    {(customer.fullName ||
                      customer.email ||
                      "C")[0].toUpperCase()}
                  </div>

                  <div>
                    <p className="font-medium">
                      {customer.fullName || "Customer"}
                    </p>

                    <p className="text-sm text-gray-500">{customer.email}</p>
                  </div>
                </div>
              </td>

              {/* Role */}
              <td className="p-4 capitalize">
                <span
                  className="bg-gray-100
                  px-3 py-1 rounded-full text-xs"
                >
                  {customer.role}
                </span>
              </td>

              {/* Orders */}
              <td className="p-4">{customer.totalOrders}</td>

              {/* Spending */}
              <td className="p-4 font-semibold">
                {formatPrice(customer.totalSpent)}
              </td>

              {/* Joined Date */}
              <td className="p-4 text-sm text-gray-500">
                {customer.createdAt?.toDate().toLocaleDateString("en-IN") ||
                  "-"}
              </td>

              {/* Action */}
              <td className="p-4">
                <Link
                  to={`/admin/customers/${customer.id}`}
                  className="border border-gray-300
                  px-4 py-2 rounded-lg text-sm
                  hover:bg-gray-100"
                >
                  View Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {customers.length === 0 && (
        <p className="text-center text-gray-500 py-10">No customers found.</p>
      )}
    </div>
  );
}

export default CustomerTable;
