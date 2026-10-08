// 1. Define the TypeScript interfaces
interface TestimonialData {
  text: string;
  name: string;
  role: string;
  rating?: number; // Optional property for rating
  image: string;
}

interface RowConfig {
  start: number;
  end: number;
  className: string;
}

// 2. Extract static data outside the component to prevent re-creation on renders
const testimonials: TestimonialData[] = [
  {
    text: "PrebuiltUI helped us move faster without sacrificing design quality. The components feel production-ready.",
    name: "Cristofer Levin",
    role: "Frontend engineer",
    rating: 5,
    image:
      "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200",
  },
  {
    text: "The attention to detail in PrebuiltUI is impressive. Saved me hours of repetitive work and time. Highly recommended.",
    name: "Rohan Mehta",
    rating: 4,
    role: "Startup founder",
    image:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
  },
  {
    text: "We were able ship faster using PrebuiltUI. The consistency across components made UI feel polished.",
    name: "Jason Kim",
    rating: 5,
    role: "Product designer",
    image:
      "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&auto=format&fit=crop&q=60",
  },
  {
    text: "PrebuiltUI feels like it was built by people who actually ship products. Components are clean and easy to use.",
    name: "Alex Turner",
    rating: 4,
    role: "Full stack developer",
    image:
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=60",
  },
  {
    text: "PrebuiltUI helped us maintain design consistency across multiple projects. It's now a core part of design.",
    name: "Sofia Martinez",
    rating: 5,
    role: "UX designer",
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&h=100&auto=format&fit=crop",
  },
  {
    text: "Our team productivity improved noticeably after adopting PrebuiltUI. It reduced design handoff friction.",
    name: "Daniel Wong",
    rating: 3,
    role: "UI designer",
    image:
      "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/userImage/userImage1.png",
  },
];

const rows: RowConfig[] = [
  { start: 0, end: 3, className: "animate-scroll" },
  { start: 3, end: 6, className: "animate-scroll-reverse" },
];

export default function Testimonial() {
  // SVG Star component for cleaner code
  const StarIcon = ({ filled }: { filled?: boolean }) => (
    <svg
      className="w-4 h-4 text-blue-400"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 17.25l-6.16 3.73 1.64-7.03L2.5 9.77l7.19-.61L12 2.5l2.31 6.66 7.19.61-5 4.18 1.64 7.03z"
      />
    </svg>
  );

  return (
    <section
      className="bg-[#FAFAFA] py-16 px-4"
      style={{ fontFamily: '"Geist", sans-serif' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-block bg-neutral-100 border border-neutral-400 rounded-full px-4 py-1 mb-3">
            <span className="text-xs text-neutral-600">Loved by clients</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-medium text-neutral-900 mb-4">
            What people are saying
          </h2>
          <p className="text-neutral-600 text-sm max-w-96 mx-auto">
            Real feedback from founders, developers and teams building
            production-ready products.
          </p>
        </div>

        {/* Scrolling Rows Container */}
        <div className="space-y-6">
          {rows.map((row, rowIndex) => {
            // Duplicate the data to create the seamless infinite scroll illusion
            const rowData = [
              ...testimonials.slice(row.start, row.end),
              ...testimonials.slice(row.start, row.end),
            ];

            return (
              <div key={rowIndex} className="relative overflow-hidden">
                {/* Left/Right Fade Overlays */}
                <div className="absolute left-0 top-0 bottom-0 w-28 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10 pointer-events-none"></div>
                <div className="absolute right-0 top-0 bottom-0 w-28 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10 pointer-events-none"></div>

                {/* Animated Track */}
                <div className={`flex gap-6 ${row.className}`}>
                  {rowData.map((testimonial, index) => (
                    <div
                      key={index}
                      className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 shrink-0 w-[350px]"
                    >
                      {/* Stars */}
                      <div className="flex mb-4">
                        {[...Array(5)].map((_, i) => (
                          <StarIcon
                            key={i}
                            filled={
                              testimonial.rating
                                ? testimonial.rating > i
                                : false
                            }
                          />
                        ))}
                      </div>

                      {/* Content */}
                      <p className="text-neutral-700 text-sm mb-6">
                        {testimonial.text}
                      </p>

                      {/* Author Info */}
                      <div className="flex items-center gap-3">
                        <img
                          src={testimonial.image}
                          alt={testimonial.name}
                          className="w-11 h-11 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-medium text-neutral-800 text-sm">
                            {testimonial.name}
                          </p>
                          <p className="text-neutral-600 text-sm">
                            {testimonial.role}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
