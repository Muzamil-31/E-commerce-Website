// function ProductReviews({ reviews = [] }) {
//   return (
//     <section className="mt-16 border-t border-gray-200 pt-10">
//       <h2 className="text-3xl font-bold mb-2">Customer Reviews</h2>

//       <p className="text-gray-500 mb-8">{reviews.length} customer reviews</p>

//       {reviews.length === 0 ? (
//         <p className="text-gray-500">No reviews available.</p>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {reviews.map((review, index) => (
//             <div
//               key={`${review.reviewerEmail}-${index}`}
//               className="border border-gray-200 rounded-xl p-6"
//             >
//               <div className="flex items-center gap-3">
//                 <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold">
//                   {review.reviewerName[0].toUpperCase()}
//                 </div>

//                 <div>
//                   <h3 className="font-semibold">{review.reviewerName}</h3>

//                   <p className="text-sm text-gray-500">
//                     {new Date(review.date).toLocaleDateString("en-IN")}
//                   </p>
//                 </div>
//               </div>

//               <div className="flex items-center gap-1 mt-4">
//                 {Array.from({ length: 5 }, (_, i) => (
//                   <span
//                     key={i}
//                     className={`text-xl ${
//                       i < review.rating ? "text-yellow-500" : "text-gray-300"
//                     }`}
//                   >
//                     ★
//                   </span>
//                 ))}

//                 <span className="text-sm text-gray-500 ml-2">
//                   {review.rating}/5
//                 </span>
//               </div>

//               <p className="text-gray-600 mt-4">{review.comment}</p>
//             </div>
//           ))}
//         </div>
//       )}
//     </section>
//   );
// }

// export default ProductReviews;
