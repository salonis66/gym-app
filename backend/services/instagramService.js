const axios = require("axios");
const https = require("https");

async function getInstagramData(
  instagramUrl
) {
  try {

    const username =
      instagramUrl
        .split("instagram.com/")[1]
        ?.replace(/\//g, "");

    if (!username) {
      return {
        followers: "",
        following: "",
        posts: "",
      };
    }

    const response =
      await axios.get(
        `https://www.instagram.com/api/v1/users/web_profile_info/?username=${username}`,
        {
          timeout: 15000,

          httpsAgent:
            new https.Agent({
              keepAlive: true,
            }),

          headers: {
            "x-ig-app-id":
              "936619743392459",

            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",

            "Accept-Language":
              "en-US,en;q=0.9",

            "Referer":
              "https://www.instagram.com/",

            "Origin":
              "https://www.instagram.com",
          },
        }
      );

    const user =
  response?.data?.data?.user;

if (!user) {

  console.log(
    "Invalid Instagram Response"
  );

  console.log(response.data);

  return {
    followers: "",
    following: "",
    posts: "",
  };
}

    return {
      followers:
        user.edge_followed_by.count,

      following:
        user.edge_follow.count,

      posts:
        user.edge_owner_to_timeline_media.count,
    };

  } catch (error) {

    console.log(
      "Instagram Error:",
      error.response?.data ||
      error.message
    );
    console.log(
  JSON.stringify(
    error.response?.data,
    null,
    2
  )
);

console.log(error.message);

    return {
  followers: "",
  following: "",
  posts: "",
  error:
    error.response?.data ||
    error.message,
};
  }
}

module.exports = {
  getInstagramData,
};