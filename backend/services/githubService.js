const path = require("path");

let octokitInstance = null;

/*
  LOAD OCTOKIT
*/

async function getOctokit() {

  if (!octokitInstance) {

    const { Octokit } =
      await import("@octokit/rest");

    octokitInstance = new Octokit({
      auth: process.env.GITHUB_TOKEN2,
    });

  }

  return octokitInstance;

}

/*
  ENV
*/

const OWNER =
  process.env.GITHUB_OWNER;

const REPO =
  process.env.GITHUB_REPO;

const BRANCH =
  process.env.GITHUB_BRANCH;

const BASE_URL =
  process.env.GITHUB_BASE_URL;

/*
  UPLOAD / UPDATE FILE
*/

async function uploadFileToGithub({

  filePath,
  content,
  message,

}) {

  try {

    const octokit =
      await getOctokit();

    let sha;

    /*
      CHECK IF FILE EXISTS
    */

    try {

      const existingFile =
        await octokit.repos.getContent({

          owner: OWNER,

          repo: REPO,

          path: filePath,

          ref: BRANCH,

        });

      sha =
        existingFile.data.sha;

    } catch (err) {

      /*
        FILE DOES NOT EXIST
      */

      sha = undefined;

    }

    /*
      CONVERT CONTENT TO BASE64
    */

    const base64Content =
      Buffer.isBuffer(content)

        ? content.toString("base64")

        : Buffer.from(content)
            .toString("base64");

    /*
      CREATE / UPDATE FILE
    */

    const response =
      await octokit.repos
        .createOrUpdateFileContents({

          owner: OWNER,

          repo: REPO,

          path: filePath,

          message,

          content:
            base64Content,

          branch: BRANCH,

          sha,

        });

    /*
      RETURN PUBLIC URL
    */

    return {

      success: true,

      url:
        `${BASE_URL}/${filePath}`,

      data: response.data,

    };

  } catch (error) {

    console.log(
      "GitHub Upload Error:",
      error
    );

    return {

      success: false,

      error:
        error.message ||
        "GitHub upload failed",

    };

  }

}

/*
  DELETE FILE
*/

async function deleteFileFromGithub(
  filePath,
  message = "Delete file"
) {

  try {

    const octokit =
      await getOctokit();

    /*
      GET FILE SHA
    */

    const existingFile =
      await octokit.repos.getContent({

        owner: OWNER,

        repo: REPO,

        path: filePath,

        ref: BRANCH,

      });

    const sha =
      existingFile.data.sha;

    /*
      DELETE FILE
    */

    await octokit.repos
      .deleteFile({

        owner: OWNER,

        repo: REPO,

        path: filePath,

        message,

        sha,

        branch: BRANCH,

      });

    return {

      success: true,

    };

  } catch (error) {

    console.log(
      "GitHub Delete Error:",
      error
    );

    return {

      success: false,

      error:
        error.message ||
        "Delete failed",

    };

  }

}

/*
  GET PUBLIC URL
*/

function getGithubFileUrl(
  filePath
) {

  return `${BASE_URL}/${filePath}`;

}



async function getFolderImages(
  folderPath
) {

  try {

    const octokit =
      await getOctokit();

    const response =
      await octokit.repos.getContent({

        owner: OWNER,

        repo: REPO,

        path: folderPath,

        ref: BRANCH,

      });

    return response.data.map(
      (file) => file.download_url
    );

  } catch (error) {

    return [];

  }

}

async function checkFileExists(
  filePath
) {

  try {

    const octokit =
      await getOctokit();

    await octokit.repos.getContent({

      owner: OWNER,

      repo: REPO,

      path: filePath,

      ref: BRANCH,

    });

    return true;

  } catch (error) {

    return false;

  }

}

module.exports = {

  uploadFileToGithub,

  deleteFileFromGithub,

  getGithubFileUrl,

  getFolderImages,

  checkFileExists,

};