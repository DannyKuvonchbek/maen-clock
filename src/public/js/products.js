console.log("Products frontend javascript file");

$(function () {
  $(".product-collection").on("change", () => {
    const selectedValue = $(".product-collection").val();
    if (selectedValue === "DRINK") {
      $("#product-collection").hide();
      $("#product-volume").show();
    } else {
      $("#product-volume").hide();
      $("#product-collection").show();
    }
  });

  $("#process-btn").on("click", () => {
    $(".dish-container").not("#update-product-form").slideToggle(300);
    $("#process-btn").css("display", "none");
  });

  $("#cancel-btn").on("click", () => {
    $(".dish-container").not("#update-product-form").slideToggle(200);
    $("#process-btn").css("display", "flex");
  });

  $("#cancel-update-btn").on("click", () => {
    $("#update-product-form").slideUp(200);
    $("#process-btn").css("display", "flex");
  });

  $(".edit-product-btn").on("click", function () {
    const $button = $(this);

    $(".update-product-id").val($button.data("id"));
    $(".update-product-name").val($button.data("name"));
    $(".update-product-collection").val($button.data("collection"));
    $(".update-product-size").val($button.data("size"));
    $(".update-product-price").val($button.data("price"));
    $(".update-product-left-count").val($button.data("leftcount"));
    $(".update-product-desc").val($button.data("desc") || "");

    $("#update-product-form").slideDown(300);
    $(".dish-container").not("#update-product-form").slideUp(200);
    $("#process-btn").css("display", "none");
  });

  $("#update-product-form").on("submit", async function (e) {
    e.preventDefault();

    if (!validateUpdateForm()) return;

    const id = $(".update-product-id").val();
    const payload = {
      productName: $(".update-product-name").val(),
      productCollection: $(".update-product-collection").val(),
      productSize: $(".update-product-size").val(),
      productPrice: Number($(".update-product-price").val()),
      productLeftCount: Number($(".update-product-left-count").val()),
      productDesc: $(".update-product-desc").val(),
    };

    try {
      const response = await axios.post(`/admin/product/${id}`, payload);
      const result = response.data;

      if (result && result.data) {
        alert("Product updated successfully!");
        window.location.reload();
      } else {
        alert("Product update failed!");
      }
    } catch (err) {
      console.log(err);
      alert("Product update failed!");
    }
  });

  $(".new-product-status").on("change", async function (e) {
    const id = e.target.id;
    const productStatus = $(`#${id}.new-product-status`).val();
    console.log("id:", id);
    //console.log("productStatus:", productStatus);

    try {
      const response = await axios.post(`/admin/product/${id}`, {
        productStatus: productStatus,
      });
      //console.log("response:", response);
      const result = response.data;
      if (result.data) {
        console.log("Product updated!");
        $(".new-product-status").blur();
      } else alert("Product update failed!");
    } catch (err) {
      console.log(err);
      alert("Product update failed!");
    }
  });
});

function validateForm() {
  const productName = $(".product-name").val();
  const productPrice = $(".product-price").val();
  const productLeftCount = $(".product-left-count").val();
  const productCollection = $(".product-collection").val();
  const productDesc = $(".product-desc").val();
  const productStatus = $(".product-status").val();

  if (
    productName === "" ||
    productPrice === "" ||
    productLeftCount === "" ||
    productCollection === "" ||
    productDesc === "" ||
    productStatus === ""
  ) {
    alert("Please insert all details!");
    return false;
  } else return true;
}

function validateUpdateForm() {
  const productName = $(".update-product-name").val();
  const productPrice = $(".update-product-price").val();
  const productLeftCount = $(".update-product-left-count").val();
  const productCollection = $(".update-product-collection").val();
  const productSize = $(".update-product-size").val();

  if (
    !productName ||
    !productPrice ||
    !productLeftCount ||
    !productCollection ||
    !productSize
  ) {
    alert("Please fill all update details!");
    return false;
  }

  return true;
}

function previewFileHandler(input, order) {
  const imgClassName = input.className;
  //console.log("input:", input);

  const file = $(`.${imgClassName}`).get(0).files[0];

  const fileType = file["type"];
  const validImageType = ["image/jpg", "image/jpeg", "image/png"];

  if (!validImageType.includes(fileType)) {
    alert("Please insert only jpg, jpeg and png!");
  } else {
    if (file) {
      const reader = new FileReader();
      reader.onload = function () {
        $(`#image-section-${order}`).attr("src", reader.result);
      };

      reader.readAsDataURL(file);
    }
  }
}
