import User from "../components/user/User";
import { Component } from "react";
import UserContext from "../store/UserContext";

class About extends Component {
  render() {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">

        {/* LoggedIn User */}
        <div className="text-center mb-6">
          <p className="text-lg text-gray-600">Logged In User:</p>
          <UserContext.Consumer>
            {({ loggedInUser }) => (
              <h1 className="text-2xl font-semibold text-purple-600">
                {loggedInUser}
              </h1>
            )}
          </UserContext.Consumer>
        </div>

        <h2 className="text-xl text-center font-medium text-gray-700 mb-8">
          This is Swiggy
        </h2>

        <div className="flex flex-col md:flex-row justify-center items-start gap-8">
          <User name={"Vanshika Thesiya (Function)"} />
        </div>
      </div>
    );
  }
}

export default About;