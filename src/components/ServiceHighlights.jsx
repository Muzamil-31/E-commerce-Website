function ServiceHighlights() {
  const services = [
    {
      title: "Free Shipping",
      description: "On eligible orders"
    },
    {
      title: "Secure Shopping",
      description: "Shop with confidence"
    },
    {
      title: "Easy Returns",
      description: "Hassle-free return policy"
    },
    {
      title: "Customer Support",
      description: "We're here to help"
    }
  ];

  return (
    <section className="bg-neutral-100 py-10">

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">

        {services.map(service => (
          <div key={service.title} className="text-center">

            <h3 className="font-bold text-lg">
              {service.title}
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              {service.description}
            </p>

          </div>
        ))}

      </div>
    </section>
  );
}

export default ServiceHighlights;