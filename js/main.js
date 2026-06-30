document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".mobile-menu-btn");
  const mobileMenu = document.querySelector(".mobile-menu");
  const mobileMenuLinks = document.querySelectorAll(".mobile-menu a");

  if (menuButton && mobileMenu) {
    const setMenuState = isOpen => {
      menuButton.classList.toggle("active", isOpen);
      mobileMenu.classList.toggle("active", isOpen);
      document.body.classList.toggle("mobile-menu-open", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "모바일 메뉴 닫기" : "모바일 메뉴 열기");
    };

    menuButton.addEventListener("click", () => {
      setMenuState(!mobileMenu.classList.contains("active"));
    });

    mobileMenuLinks.forEach(link => {
      link.addEventListener("click", () => {
        setMenuState(false);
      });
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        setMenuState(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768) {
        setMenuState(false);
      }
    });
  }

  const skillsSection = document.querySelector("#skills-goals");

  if (skillsSection) {
    const skillItems = skillsSection.querySelectorAll(".skill-item");
    let hasAnimatedSkills = false;

    const getSkillLabel = skillItem => {
      const skillName = skillItem.querySelector(".skill-name");

      return skillName ? skillName.textContent.trim() : "기술 스택";
    };

    const setSkillProgress = (skillItem, value) => {
      const progressBar = skillItem.querySelector(".skill-bar");
      const percentText = skillItem.querySelector(".skill-percent");
      const skillLabel = getSkillLabel(skillItem);
      const currentValue = Math.round(value);
      const currentPercent = `${currentValue}%`;

      if (percentText) {
        percentText.textContent = currentPercent;
      }

      if (progressBar) {
        progressBar.style.setProperty("--skill-percent", currentPercent);
        progressBar.setAttribute("aria-valuenow", String(currentValue));
        progressBar.setAttribute("aria-valuetext", currentPercent);
        progressBar.setAttribute("aria-label", `${skillLabel} 숙련도 ${currentPercent}`);
      }
    };

    const animateSkillItem = skillItem => {
      const progressBar = skillItem.querySelector(".skill-bar");

      if (!progressBar) {
        return;
      }

      const targetValue = Number(progressBar.dataset.skillTarget);
      const duration = 1200;
      let startTime = null;

      // Progress Bar 애니메이션
      // CSS 변수 --skill-percent 값을 0%에서 목표값까지 프레임마다 갱신하여
      // Figma 디자인의 가로 bar가 왼쪽에서 오른쪽으로 차오르는 효과를 만든다.
      // Count Up 애니메이션
      // 같은 진행률 값을 화면에 보이는 숫자 텍스트와 aria 속성에도 동시에 반영한다.
      // requestAnimationFrame을 사용해 브라우저의 렌더링 주기에 맞춰 자연스럽게 증가시키고,
      // 마지막 프레임에서는 목표 숫자를 정확히 출력한다.
      const updateFrame = timestamp => {
        if (!startTime) {
          startTime = timestamp;
        }

        const elapsedTime = timestamp - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        const currentValue = targetValue * progress;

        setSkillProgress(skillItem, currentValue);

        if (progress < 1) {
          requestAnimationFrame(updateFrame);
          return;
        }

        setSkillProgress(skillItem, targetValue);
      };

      setSkillProgress(skillItem, 0);
      requestAnimationFrame(updateFrame);
    };

    skillItems.forEach(skillItem => {
      setSkillProgress(skillItem, 0);
    });

    // Intersection Observer
    // 기술 스택 섹션이 화면에 30% 이상 보이면 한 번만 애니메이션을 실행한다.
    // 실행 후에는 unobserve로 관찰을 종료하고 hasAnimatedSkills 플래그를 남겨
    // 사용자가 스크롤로 섹션을 다시 진입해도 애니메이션이 반복되지 않도록 한다.
    const skillsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || hasAnimatedSkills) {
            return;
          }

          hasAnimatedSkills = true;
          skillItems.forEach(skillItem => {
            animateSkillItem(skillItem);
          });
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.3,
      },
    );

    skillsObserver.observe(skillsSection);
  }

  const testimonial = document.querySelector("#testimonial");

  if (testimonial) {
    const track = testimonial.querySelector(".testimonial-track");
    const slides = Array.from(testimonial.querySelectorAll(".testimonial-slide"));
    const prevButton = testimonial.querySelector(".testimonial-prev");
    const nextButton = testimonial.querySelector(".testimonial-next");
    const pager = testimonial.querySelector(".pager");
    const status = testimonial.querySelector(".testimonial-status");
    let currentSlide = 0;

    if (track && slides.length > 0 && prevButton && nextButton && pager) {
      const pagerButtons = [];

      track.style.width = `${slides.length * 100}%`;

      slides.forEach((slide, index) => {
        const slideId = `testimonial-slide-${index + 1}`;

        slide.id = slideId;
        slide.style.width = `${100 / slides.length}%`;
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", `${index + 1} / ${slides.length} 후기`);
      });

      pager.innerHTML = "";

      slides.forEach((slide, index) => {
        const pagerButton = document.createElement("button");

        pagerButton.type = "button";
        pagerButton.textContent = String(index + 1);
        pagerButton.setAttribute("role", "tab");
        pagerButton.setAttribute("aria-controls", slide.id);
        pagerButton.setAttribute("aria-label", `${index + 1}번 후기 보기`);

        pagerButton.addEventListener("click", () => {
          moveToSlide(index);
        });

        pager.appendChild(pagerButton);
        pagerButtons.push(pagerButton);
      });

      const updateSlider = () => {
        track.style.transform = `translateX(-${currentSlide * (100 / slides.length)}%)`;

        slides.forEach((slide, index) => {
          const isActive = index === currentSlide;

          slide.setAttribute("aria-hidden", String(!isActive));
        });

        pagerButtons.forEach((button, index) => {
          const isActive = index === currentSlide;

          button.classList.toggle("active", isActive);
          button.setAttribute("aria-selected", String(isActive));
          button.setAttribute("aria-current", isActive ? "true" : "false");
          button.tabIndex = isActive ? 0 : -1;
        });

        if (status) {
          status.textContent = `현재 ${currentSlide + 1}번째 후기 슬라이드입니다. 전체 ${slides.length}개 중 ${currentSlide + 1}개를 보고 있습니다.`;
        }
      };

      function moveToSlide(index) {
        currentSlide = (index + slides.length) % slides.length;
        updateSlider(); // 0, 1, 2 // 3+3%3 0
      }

      prevButton.addEventListener("click", () => {
        moveToSlide(currentSlide - 1);
      });

      nextButton.addEventListener("click", () => {
        moveToSlide(currentSlide + 1);
      });

      updateSlider();
    }
  }

  const contactForm = document.querySelector(".contact-form");

  if (!contactForm) {
    return;
  }

  const submitButton = contactForm.querySelector('button[type="submit"]');
  const fields = {
    name: {
      element: contactForm.querySelector("#contact-name"),
      error: contactForm.querySelector("#contact-name-error"),
      validate(value) {
        if (!value) {
          return "이름을 입력해주세요.";
        }

        if (value.length < 2) {
          return "이름은 2글자 이상 입력해주세요.";
        }

        return "";
      },
    },
    email: {
      element: contactForm.querySelector("#contact-email"),
      error: contactForm.querySelector("#contact-email-error"),
      validate(value) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!value) {
          return "이메일을 입력해주세요.";
        }

        if (!emailPattern.test(value)) {
          return "올바른 이메일 형식으로 입력해주세요.";
        }

        return "";
      },
    },
    message: {
      element: contactForm.querySelector("#contact-message"),
      error: contactForm.querySelector("#contact-message-error"),
      validate(value) {
        if (!value) {
          return "메시지를 입력해주세요.";
        }

        if (value.length < 10) {
          return "메시지는 10글자 이상 입력해주세요.";
        }

        return "";
      },
    },
  };

  const validateField = (field, shouldShowMessage = true) => {
    const value = field.element.value.trim();
    const errorMessage = field.validate(value);
    const isValid = errorMessage === "";

    field.element.classList.toggle("is-error", shouldShowMessage && !isValid);
    field.element.classList.toggle("is-success", shouldShowMessage && isValid);
    field.element.setAttribute("aria-invalid", String(!isValid));
    field.error.textContent = shouldShowMessage ? errorMessage : "";

    return isValid;
  };

  const isFormValid = () =>
    Object.values(fields).every(field => field.validate(field.element.value.trim()) === "");

  const updateSubmitButton = () => {
    submitButton.disabled = !isFormValid();
  };

  const resetValidation = () => {
    Object.values(fields).forEach(field => {
      field.element.classList.remove("is-error", "is-success");
      field.element.setAttribute("aria-invalid", "false");
      field.error.textContent = "";
    });

    submitButton.disabled = true;
  };

  Object.values(fields).forEach(field => {
    field.element.addEventListener("input", () => {
      validateField(field);
      updateSubmitButton();
    });

    field.element.addEventListener("blur", () => {
      validateField(field);
      updateSubmitButton();
    });
  });

  contactForm.addEventListener("submit", event => {
    event.preventDefault();

    const validationResults = Object.values(fields).map(field => validateField(field));
    const isValid = validationResults.every(Boolean);
    updateSubmitButton();

    if (!isValid) {
      return;
    }

    alert("문의가 정상적으로 접수되었습니다.");
    contactForm.reset();
    resetValidation();
  });

  updateSubmitButton();
});
