import { useState, type Dispatch } from "react";
import { assets } from "../../assets/assets";

interface LoginState {
  value: "login" | "signup";
}

const Login = ({
  setShowLogin,
}: {
  setShowLogin: Dispatch<React.SetStateAction<boolean>>;
}) => {
  const [state, setState] = useState<LoginState>({ value: "login" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Handle login logic here
  };
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/30">
      {/* Added 'relative' to this container */}
      <div className="relative bg-white text-gray-500 max-w-96 mx-4 md:p-6 p-4 text-left text-sm rounded-xl shadow-[0px_0px_10px_0px] shadow-black/10">
        {/* <Mascot
          directions="/mascots/knight-directions.webp"
          reactions="/mascots/knight-reactions.webp"
        /> */}
        {/* Moved the close button INSIDE the relative container */}
        <div
          className="absolute top-8 right-4 z-100 cursor-pointer"
          onClick={() => setShowLogin(false)}
        >
          <img src={assets.close_icon} alt="Close" />
        </div>

        {state.value === "login" ? (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
              Welcome back
            </h2>
            <form>
              <input
                id="email"
                className="w-full bg-transparent border my-3 border-gray-500/30 outline-none rounded-full py-2.5 px-4"
                type="email"
                placeholder="Enter your email"
                required
              />
              <input
                id="password"
                className="w-full bg-transparent border mt-1 border-gray-500/30 outline-none rounded-full py-2.5 px-4"
                type="password"
                placeholder="Enter your password"
                required
              />
              <div className="text-right py-4">
                <a className="text-blue-600 underline" href="#">
                  Forgot Password
                </a>
              </div>
              <button
                type="submit"
                className="w-full mb-3 bg-indigo-500 py-2.5 rounded-full text-white"
              >
                Log in
              </button>
            </form>
            <p className="text-center mt-4">
              Don’t have an account?{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setState({ value: "signup" });
                }}
                className="text-blue-500 underline"
              >
                Signup
              </a>
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
              Want to join us? Create an account
            </h2>

            <form>
              <input
                id="email"
                className="w-full bg-transparent border my-3 border-gray-500/30 outline-none rounded-full py-2.5 px-4"
                type="email"
                placeholder="Enter your email"
                required
              />
              <input
                id="password"
                className="w-full bg-transparent border mb-3 border-gray-500/30 outline-none rounded-full py-2.5 px-4"
                type="password"
                placeholder="Enter your password"
                required
              />
              <input
                id="confirm-password"
                className="w-full bg-transparent border border-gray-500/30 outline-none rounded-full py-2.5 px-4"
                type="confirm-password"
                placeholder="Confirm your password"
                required
              />
              <button
                type="submit"
                className="w-full mb-3 mt-3 bg-indigo-500 py-2.5 rounded-full text-white"
              >
                Sign up
              </button>
            </form>
          </>
        )}
        <button
          type="button"
          className="w-full flex items-center gap-2 justify-center mt-5 bg-black py-2.5 rounded-full text-white"
        >
          <img
            className="h-4 w-4"
            src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/login/appleLogo.png"
            alt="appleLogo"
          />
          Log in with Apple
        </button>
        <button
          type="button"
          className="w-full flex items-center gap-2 justify-center my-3 bg-white border border-gray-500/30 py-2.5 rounded-full text-gray-800"
        >
          <img
            className="h-4 w-4"
            src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/login/googleFavicon.png"
            alt="googleFavicon"
          />
          Log in with Google
        </button>
      </div>
    </div>
  );
};

export default Login;
