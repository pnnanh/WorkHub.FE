# Input

```Reactjs
import React, {useState} from "react";

const Input = () => {
    const [name, setName] = useState("");

    return (
        <label className="relative w-full md:w-[80%]">
            <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                id="name"
                className="peer border-[#e5eaf2] dark:border-slate-600 bg-transparent border rounded-md outline-none px-4 py-3 w-full dark:text-[#d2e5f5] focus:border-[#3B9DF8] transition-colors duration-300"
            />
            <span
                className={`${name ? "-top-3 left-2 scale-[0.9] dark:bg-black bg-white px-[4px]" : "left-5 top-3"} absolute dark:peer-focus:bg-darkBgColor peer-focus:-top-3 peer-focus:bg-white dark:text-slate-500 peer-focus:left-2 peer-focus:scale-[0.9] peer-focus:text-[#3B9DF8] text-[#777777] peer-focus:px-1 transition-all duration-300`}>
                Your name
            </span>
        </label>
    );
};

export default Input;
```

# TextArea

```Reactjs

import React, {useState} from "react";

const TextArea = () => {
    const [name, setName] = useState("");

    return (
        <label className="relative w-full md:w-[80%]">
             <textarea
                 name="name"
                 id="name"
                 value={name}
                 onChange={(e) => setName(e.target.value)}
                 className="peer dark:border-slate-700 dark:bg-transparent border-[#e5eaf2] border rounded-md outline-none px-4 min-h-[200px] py-3 dark:text-slate-400 w-full focus:border-[#3B9DF8] transition-colors duration-300"
             />
            <span
                className={`${name ? "-top-3 left-2 scale-[0.9] dark:bg-black bg-white px-[4px]" : "left-5 top-3.5"} absolute dark:text-slate-500 dark:peer-focus:bg-[#020617] peer-focus:-top-3 peer-focus:bg-white peer-focus:left-2 peer-focus:scale-[0.9] peer-focus:text-[#3B9DF8] text-[#777777] peer-focus:px-1 transition-all duration-300`}>
                Write something about zenUI
            </span>
        </label>
    );
};

export default TextArea;
                
```

# Number 

```Reactjs

import React, {useState} from "react";

// react icons
import {FiMinus, FiPlus} from "react-icons/fi";

const NumberInput = () => {

    const [countValue, setCountValue] = useState(0);

    const handleIncrement = () => {
        setCountValue((prevValue) => prevValue + 1);
    };

    const handleDecrement = () => {
        setCountValue((prevValue) => prevValue - 1);
    };

    const handleInputChange = (e) => {
        setCountValue(Number(e.target.value));
    };

    return (
        <div className="flex px-2 py-0.5 items-center dark:border-slate-700 mx-auto border border-gray-200 rounded-md">
            <button
                className="bg-gray-100 dark:bg-slate-800 dark:text-[#abc2d3] p-[10px] rounded-full text-gray-700 text-[1.1rem]"
                onClick={handleDecrement}
            >
                <FiMinus/>
            </button>
            <input
                type="number"
                value={countValue}
                className="w-[70px] py-2.5 outline-none dark:bg-transparent dark:text-[#abc2d3] focus:ring-0 border-none text-center text-[1.1rem]"
                onInput={handleInputChange}
            />
            <button
                className="bg-gray-100 p-[10px] dark:bg-slate-800 dark:text-[#abc2d3] rounded-full text-gray-700 text-[1.1rem]"
                onClick={handleIncrement}
            >
                <FiPlus/>
            </button>
        </div>
    );
};

export default NumberInput;
                    
```

# Checkbox

```Reactjs

import React, {useState} from "react";

const Checkbox = () => {

    const [checked, setChecked] = useState(false);

    const handleInputChange = (event) => {
        if (event.target.checked) {
            setChecked(true);
        } else {
            setChecked(false);
        }
    };

    return (
        <label className="flex items-center gap-[10px] cursor-pointer">
            <input
                type="checkbox"
                className="hidden"
                onChange={handleInputChange}
            />
            <div className="relative">
                    <span
                        className={`${
                            checked
                                ? "opacity-100 z-20 scale-[1]"
                                : "opacity-0 scale-[0.4] z-[-1]"
                        } transition-all duration-200 absolute top-0 left-0`}
                    >
                      <svg
                          width="21"
                          height="21"
                          viewBox="0 0 20 20"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                      >
                        <g id="Group 335">
                          <rect
                              id="Rectangle 331"
                              x="-0.00012207"
                              y="6.10352e-05"
                              width="20"
                              height="20"
                              rx="4"
                              className="fill-[#3B9DF8]"
                              stroke="#3B9DF8"
                          ></rect>
                          <path
                              id="Vector"
                              d="M8.19594 15.4948C8.0646 15.4949 7.93453 15.4681 7.81319 15.4157C7.69186 15.3633 7.58167 15.2865 7.48894 15.1896L4.28874 11.8566C4.10298 11.6609 3.99914 11.3965 3.99988 11.1213C4.00063 10.8461 4.10591 10.5824 4.29272 10.3878C4.47953 10.1932 4.73269 10.0835 4.99689 10.0827C5.26109 10.0819 5.51485 10.1901 5.70274 10.3836L8.19591 12.9801L14.2887 6.6335C14.4767 6.4402 14.7304 6.3322 14.9945 6.33307C15.2586 6.33395 15.5116 6.44362 15.6983 6.63815C15.8851 6.83268 15.9903 7.09627 15.9912 7.37137C15.992 7.64647 15.8883 7.91073 15.7027 8.10648L8.90294 15.1896C8.8102 15.2865 8.7 15.3633 8.57867 15.4157C8.45734 15.4681 8.32727 15.4949 8.19594 15.4948Z"
                              fill="white"
                          ></path>
                        </g>
                      </svg>
                    </span>

                <span
                    className={`${
                        !checked
                            ? "opacity-100 z-20 scale-[1]"
                            : "opacity-0 scale-[0.4] z-[-1]"
                    } transition-all duration-200`}
                >
                      <svg
                          width="21"
                          height="21"
                          viewBox="0 0 20 20"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                      >
                        <g id="Group 335">
                          <rect
                              id="Rectangle 331"
                              x="-0.00012207"
                              y="6.10352e-05"
                              width="20"
                              height="20"
                              rx="4"
                              className="fill-transparent"
                              stroke="#ccc"
                          ></rect>
                        </g>
                      </svg>
                    </span>
            </div>

            <span className="text-[1.2rem] dark:text-[#abc2d3] text-[#424242]">ZenUI Library</span>
        </label>
    );
};

export default Checkbox;                      
                    
```

# Checkbox Group

```Reactjs


import React, {useState} from "react";

const CheckboxGroup = () => {

    const [selected, setSelected] = useState([]);

    const handleChange = (value) => {
        if (selected.includes(value)) {
            setSelected(selected.filter((i) => i !== value));
        } else {
            setSelected([...selected, value]);
        }
    };

    return (
        <div className="flex flex-col gap-[10px]">
            {[1, 2, 3].map((item) => (
                <label
                    key={item}
                    className="flex items-center gap-[10px] cursor-pointer"
                >
                    <input
                        type="checkbox"
                        name="checkboxGroup"
                        value={item}
                        checked={selected.includes(item)}
                        onChange={() => handleChange(item)}
                        className="hidden"
                    />
                    <div className="relative">
                        <span
                            className={`${
                                selected.includes(item)
                                    ? "opacity-100 z-20 scale-[1]"
                                    : "opacity-0 scale-[0.4] z-[-1]"
                            } transition-all duration-200 absolute top-0 left-0`}
                        >
                          <svg
                              width="21"
                              height="21"
                              viewBox="0 0 20 20"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                          >
                            <g id="Group 335">
                              <rect
                                  id="Rectangle 331"
                                  x="-0.00012207"
                                  y="6.10352e-05"
                                  width="20"
                                  height="20"
                                  rx="4"
                                  className="fill-[#3B9DF8]"
                                  stroke="#3B9DF8"
                              ></rect>
                              <path
                                  id="Vector"
                                  d="M8.19594 15.4948C8.0646 15.4949 7.93453 15.4681 7.81319 15.4157C7.69186 15.3633 7.58167 15.2865 7.48894 15.1896L4.28874 11.8566C4.10298 11.6609 3.99914 11.3965 3.99988 11.1213C4.00063 10.8461 4.10591 10.5824 4.29272 10.3878C4.47953 10.1932 4.73269 10.0835 4.99689 10.0827C5.26109 10.0819 5.51485 10.1901 5.70274 10.3836L8.19591 12.9801L14.2887 6.6335C14.4767 6.4402 14.7304 6.3322 14.9945 6.33307C15.2586 6.33395 15.5116 6.44362 15.6983 6.63815C15.8851 6.83268 15.9903 7.09627 15.9912 7.37137C15.992 7.64647 15.8883 7.91073 15.7027 8.10648L8.90294 15.1896C8.8102 15.2865 8.7 15.3633 8.57867 15.4157C8.45734 15.4681 8.32727 15.4949 8.19594 15.4948Z"
                                  fill="white"
                              ></path>
                            </g>
                          </svg>
                        </span>

                        <span
                            className={`${
                                !selected.includes(item)
                                    ? "opacity-100 z-20 scale-[1]"
                                    : "opacity-0 scale-[0.4] z-[-1]"
                            } transition-all duration-200`}
                        >
                          <svg
                              width="21"
                              height="21"
                              viewBox="0 0 20 20"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                          >
                            <g id="Group 335">
                              <rect
                                  id="Rectangle 331"
                                  x="-0.00012207"
                                  y="6.10352e-05"
                                  width="20"
                                  height="20"
                                  rx="4"
                                  className="fill-transparent"
                                  stroke="#ccc"
                              ></rect>
                            </g>
                          </svg>
                        </span>
                    </div>
                    <span className="text-[1.2rem] dark:text-[#abc2d3] text-[#424242]">
                        ZenUI Library
                      </span>
                </label>
            ))}
        </div>
    );
};

export default CheckboxGroup;
                                    
```

# Switch

```Reactjs


import React, {useState} from "react";

const Switch = () => {

    const [isToggle, setIsToggle] = useState(false);

    return (
        <div className="p-8 mb-4 flex flex-wrap items-center gap-5 justify-center">

            <div
                className={`${
                    isToggle ? "!bg-[#3B9DF8]" : "bg-[#f0f0f0]"
                } w-[65px] h-[38px] py-[0.210rem] dark:border-slate-700 dark:bg-slate-800 px-[0.230rem] cursor-pointer border transition-colors duration-500 border-[#e5eaf2]  rounded-lg relative`}
                onClick={() => setIsToggle(!isToggle)}
            >
                <div
                    className={`${
                        isToggle
                            ? " translate-x-[26px] rotate-[90deg] !bg-white"
                            : "translate-x-[0px] rotate-[0deg]"
                    } w-[29px] h-[29px] transition-all dark:bg-slate-300 duration-500 rounded-md bg-[#fff]`}
                    style={{boxShadow: "1px 2px 5px 2px rgb(0,0,0,0.1)"}}
                ></div>
            </div>            
        </div>
    );
};

export default Switch;
                                    
```

# Single select

```Reactjs

import React, {useEffect, useState} from "react";

// react icons
import {IoIosArrowDown} from "react-icons/io";
import {IoCheckmark} from "react-icons/io5";

const SingleSelect = () => {
    const [searchValue, setSearchValue] = useState("");
    const [isOpenDropdown, setIsOpenDropdown] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const options = [
        { id: 1, name: "Option 1" },
        { id: 2, name: "Option 2" },
        { id: 3, name: "Option 3" },
        { id: 4, name: "Option 4" },
        { id: 5, name: "Option 5" },
    ];

    const filteredItems = options.filter((item) =>
        item.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    const isSelected = (item) => {
        return selectedItem?.id === item.id;
    };

    const toggleItem = (item) => {
        setSelectedItem(item);
    };

    // outside click to off the dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (event.target.closest(".custom-select")) return;
            setTimeout(() => {
                setIsOpenDropdown(false);
            }, 200);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="p-8 mb-4 flex items-center flex-col gap-5 justify-center">
            <div className="relative custom-select w-[80%]">
                {/* Input field with search functionality */}
                <input
                    type="text"
                    placeholder="Search.."
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onFocus={() => setIsOpenDropdown(true)}
                    className={`w-full dark:border-slate-600 dark:bg-transparent dark:text-[#abc2d3] border border-gray-300 rounded-md px-3 py-2 focus:outline-none`}
                />

                <IoIosArrowDown
                    className={`${
                        isOpenDropdown ? "rotate-[180deg]" : "rotate-0"
                    } transition-all duration-300 text-[1.3rem] absolute top-[50%] transform translate-y-[-50%] right-3 text-gray-500`}
                />

                {/* Dropdown menu */}
                {isOpenDropdown && (
                    <div
                        className="absolute left-0 w-full mt-1 border dark:border-slate-700 dark:bg-slate-800 border-gray-200 rounded-md bg-white shadow-lg z-20">
                        <div className="w-full overflow-auto">
                            {filteredItems.map((item) => (
                                <p
                                    key={item.id}
                                    onClick={() => toggleItem(item)}
                                    className="cursor-pointer px-3 py-2 dark:hover:bg-slate-900/40 flex items-center hover:bg-gray-200 dark:text-[#abc2d3]"
                                >
                                    <IoCheckmark
                                        className={`${
                                            isSelected(item)
                                                ? "scale-[1] opacity-100"
                                                : "scale-[0.5] opacity-0"
                                        } mr-2 transition-all text-[1.3rem] duration-300`}
                                    />
                                    {item.name}
                                </p>
                            ))}

                            {filteredItems?.length === 0 && (
                                <p className="text-center dark:text-[#abc2d3] text-[0.9rem] text-[#424242] py-8">
                                    No search found!
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SingleSelect;
                
```

# Multiple select

```Reactjs


import React, {useEffect, useState} from "react";

// react icons
import {IoIosArrowDown} from "react-icons/io";
import {IoCheckmark} from "react-icons/io5";

const MultiSelect = () => {
    const [searchValue, setSearchValue] = useState("");
    const [isOpenDropdown, setIsOpenDropdown] = useState(false);
    const [selectedOptions, setSelectedOptions] = useState([]);

    const options = [
        { id: 1, name: "Option 1" },
        { id: 2, name: "Option 2" },
        { id: 3, name: "Option 3" },
        { id: 4, name: "Option 4" },
        { id: 5, name: "Option 5" },
    ];

    const filteredItems = options.filter((item) =>
        item.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    const isSelected = (item) => {
        return selectedOptions.some((selectedItem) => selectedItem.id === item.id);
    };

    const toggleSelectItem = (item) => {
        if (isSelected(item)) {
            setSelectedOptions(
                selectedOptions.filter((selectedItem) => selectedItem.id !== item.id)
            );
        } else {
            setSelectedOptions([...selectedOptions, item]);
        }
    };

    const removeItem = (option) => {
        setSelectedOptions(
            selectedOptions.filter((selectedItem) => selectedItem.id !== option.id)
        );
    };

    useEffect(() => {
        document.addEventListener("click", (event) => {
            if (!event.target.closest(".custom-select")) {
                setIsOpenDropdown(false);
            }
        });
    }, [isOpenDropdown]);

    return (
        <div className="p-8 mb-4 flex items-center flex-col gap-5 justify-center">
            <div className="relative custom-select w-[80%]">
                {/* Input field with search functionality */}
                <input
                    type="text"
                    placeholder="Search.."
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onFocus={() => setIsOpenDropdown(true)}
                    className={`w-full dark:bg-transparent dark:border-slate-600 dark:text-[#abc2d3] border border-gray-300 rounded-md px-3 py-2 focus:outline-none`}
                />

                <IoIosArrowDown
                    className={`${
                        isOpenDropdown ? "rotate-[180deg]" : "rotate-0"
                    } transition-all duration-300 text-[1.3rem] absolute top-[10px] right-3 text-gray-500`}
                />

                {/* Dropdown menu */}
                {isOpenDropdown && (
                    <div
                        className="absolute dark:border-slate-700 dark:bg-slate-800 left-0 w-full mt-1 border border-gray-200 rounded-md bg-white shadow-lg z-20">
                        <div className="w-full overflow-auto">
                            {filteredItems.map((item) => (
                                <p
                                    key={item.id}
                                    onClick={() => toggleSelectItem(item)}
                                    className="cursor-pointer dark:text-[#abc2d3] dark:hover:bg-slate-900/40 px-3 py-2 flex items-center hover:bg-gray-200"
                                >
                                    <IoCheckmark
                                        className={`${
                                            isSelected(item)
                                                ? "scale-[1] opacity-100"
                                                : "scale-[0.5] opacity-0"
                                        } mr-2 transition-all text-[1.3rem] duration-300`}
                                    />
                                    {item.name}
                                </p>
                            ))}

                            {filteredItems?.length === 0 && (
                                <p className="text-center dark:text-[#abc2d3] text-[0.9rem] text-[#424242] py-8">
                                    No search found!
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* Selected items */}
                {selectedOptions?.length > 0 && (
                    <div className="flex items-center gap-[5px] flex-wrap">
                        {selectedOptions?.map((item) => (
                            <div
                                key={item.id}
                                className="bg-blue-100 dark:bg-slate-800 dark:border-slate-700 dark:border dark:text-[#abc2d3]/80 min-w-fit text-blue-800 px-3 py-[0.1rem] text-[0.9rem] rounded-full flex items-center mt-2"
                            >
                                {item.name}
                                <button
                                    onClick={() => removeItem(item)}
                                    className="ml-2 dark:text-red-600 text-blue-800 text-[1.2rem]"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MultiSelect;
                
```

# Radio

```Reactjs

import React, {useState} from "react";

const Radio = () => {
    const [isToggle, setIsToggle] = useState(false);

    return (
        <div className="flex items-center gap-[10px]">
            <div
                className={` w-[32px] h-[32px] border border-[#3B9DF8]  rounded-md flex items-center justify-center cursor-pointer `}
                onClick={() => setIsToggle(!isToggle)}
            >
                <div
                    className={`${
                        isToggle
                            ? "bg-[#3B9DF8] scale-[1]"
                            : "bg-transparent scale-[0.7]"
                    } w-[25px] h-[25px] transition-all duration-200 rounded-md`}
                ></div>
            </div>

            <p
                className="text-[1.2rem] font-bold dark:text-[#abc2d3] text-[#424242] cursor-pointer"
                onClick={() => setIsToggle(!isToggle)}
            >
                Toggle
            </p>
        </div>
    );
};

export default Radio;
                                    
```

# Upload

```Reactjs

import React, {useState} from "react";

// react icons
import {IoMdCloudUpload} from "react-icons/io";
import {MdDelete} from "react-icons/md";

const UploadFile = () => {
    const [image, setImage] = useState("");

    const handleImageUpload = () => {
        document.getElementById("image_input").click();
    };

    const handleFileChange = (e) => {
        e.preventDefault();
        const file = event.target.files[0];
        if (file) {
            const imageURL = URL.createObjectURL(file);
            setImage(imageURL);
        }
    };

    return (
        <div className="p-8 mb-4 flex items-center flex-col gap-5 justify-center">
            <input
                type="file"
                name="image"
                id="image_input"
                className="hidden"
                onChange={handleFileChange}
            />
            {image === "" ? (
                <div
                    className="w-full md:w-[90%] flex dark:border-slate-700 dark:bg-slate-900 items-center justify-center flex-col bg-white border border-dashed border-[#3B9DF8] rounded-md py-6 ">
                    <IoMdCloudUpload className="text-[3rem] text-primary"/>
                    <p className="mt-2 text-text dark:text-[#abc2d3]">Drag and drop here</p>
                    <p className=" text-text dark:text-[#abc2d3]">or</p>

                    <button
                        className="px-6 py-1.5 text-[#3B9DF8]"
                        onClick={handleImageUpload}
                    >
                        Browse
                    </button>
                </div>
            ) : (
                <div className="relative w-full md:w-[80%] h-[200px]">
                    <img
                        src={image}
                        alt="image"
                        className="w-full h-full object-cover"
                    />
                    <MdDelete
                        className="text-[2rem] text-white bg-[#000000ad] p-1 absolute top-0 right-0 cursor-pointer"
                        onClick={() => setImage("")}
                    />
                </div>
            )}
        </div>
    );
};

export default UploadFile;
                
```

# Button

```Reactjs

import React from "react";

const Button = () => {

    return (
        <div className="p-8 mb-4 flex items-center flex-wrap gap-5 justify-center">
            <button
                className="px-8 py-3 relative shadow-lg before:absolute before:top-0 before:left-0 before:w-0 before:h-0 before:border-l-[4px] before:border-t-[4px] before:border-transparent dark:bg-slate-800 dark:text-slate-300 hover:before:w-full hover:before:h-full hover:before:border-primary hover:before:transition-all hover:before:duration-500 after:border-r-[4px] after:border-b-[4px] after:border-transparent hover:after:border-primary after:absolute after:bottom-0 after:right-0 after:w-0 after:h-0 hover:after:w-full hover:after:h-full hover:after:transition-all hover:after:duration-500">
                Button 1
            </button>        
        </div>
    );
};

export default Button;
                    
```

# Dropdown Button

```Reactjs

import React, {useEffect, useState} from "react";

// react icons
import {MdKeyboardArrowDown} from "react-icons/md";

const DropdownButton = () => {
    const [publishButtonActive, setPublishButtonActive] = useState(false);
    const [publishButtonText, setPublishButtonText] = useState("Publish");

    const publishButtonContent = [
        "Publish", "Set as draft"
    ]

    const handlePublishButtonClick = (item) => {
        setPublishButtonText(item)
        setPublishButtonActive(false)
    }

    useEffect(() => {
        const handleClick = (event) => {
            if(!event.target.closest(".publishButtonOptions") && !event.target.closest(".publishButton")){
                setPublishButtonActive(false)
            }
        };
        document.addEventListener("click", handleClick);
        return () => {
            document.removeEventListener("click", handleClick);
        };
    }, []);

    return (
        <div
            className="flex items-center rounded bg-[#3B9DF8] border-none outline-none text-[#fff] justify-between relative">
            <button
                className="text-[1rem] px-6 py-1.5 transition-all duration-500 cursor-auto">
                {publishButtonText}
            </button>

            <div onClick={() => setPublishButtonActive(!publishButtonActive)}
                 className="bg-[#005fb2] w-[50px] py-1.5 flex items-center justify-center cursor-pointer rounded-r publishButton">
                <MdKeyboardArrowDown className="text-[2rem]"/>
            </div>

            <ul className={`${publishButtonActive ? "opacity-100 z-20 translate-y-0" : " opacity-0 z-[-1] translate-y-[-5px]"} dark:bg-slate-800 dark:text-[#abc2d3] publishButtonOptions transition-all duration-500 flex flex-col bg-white absolute top-[46px] rounded right-0 text-text text-[0.9rem]`}>
                {
                    publishButtonContent?.map((item, index) => (
                        <li className="py-2 px-6 hover:bg-gray-50 dark:hover:bg-slate-900/40 rounded cursor-pointer"
                            key={index} onClick={() => handlePublishButtonClick(item)}>{item}</li>
                    ))
                }
            </ul>
        </div>
    );
};

export default DropdownButton;
                    
```


# Accordion

```Reactjs

import React, {useState} from "react";

// react icons
import {FaChevronDown} from "react-icons/fa6";

const Accordion = () => {
    const accordingData = [
        {
            title: "What is the purpose of wireframing in design?",
            description:
                "Wireframing outlines the basic structure and layout of a design, serving as a visual guide before detailed development.",
        },
        {
            title: "Why is user-centered design important?",
            description:
                "User-centered design ensures products meet the needs and preferences of the end-users, enhancing usability and satisfaction.",
        },
        {
            title: "What role does contrast play in graphic design?",
            description:
                "Contrast in graphic design emphasizes differences, making elements stand out and improving visual hierarchy.",
        },

        {
            title: `Define the term "responsive design" in web development.`,
            description:
                "Responsive design ensures web pages adapt to various screen sizes, providing an optimal user experience on different devices.",
        },

        {
            title: "What is the significance of color theory in design?",
            description:
                "Color theory guides the selection and combination of colors to evoke specific emotions, enhance readability, and create visually appealing designs.",
        },
    ];

    const [isAccordingOpen, setIsAccordingOpen] = useState(0);

    const handleClick = (index) =>
        setIsAccordingOpen((prevIndex) => (prevIndex === index ? null : index));

    return (
        <div className="flex gap-3 flex-col w-full">
            {accordingData?.map((according, index) => (
                <article
                    key={index}
                    className="border-b dark:border-slate-700 border-border rounded py-3"
                >
                    <div
                        className="flex gap-2 cursor-pointer items-center justify-between w-full"
                        onClick={() => handleClick(index)}
                    >
                        <h2 className="text-[#3B9DF8] font-[600] text-[1.2rem]">
                            {according.title}
                        </h2>
                        <p>
                            <FaChevronDown
                                className={`text-[1.2rem] dark:text-slate-600 text-text transition-all duration-300 ${
                                    isAccordingOpen === index &&
                                    "rotate-[180deg] !text-[#3B9DF8]"
                                }`}
                            />
                        </p>
                    </div>
                    <div
                        className={`grid transition-all duration-300 overflow-hidden ease-in-out ${
                            isAccordingOpen === index
                                ? "grid-rows-[1fr] opacity-100 mt-4"
                                : "grid-rows-[0fr] opacity-0"
                        }`}
                    >
                        <p className="text-[#424242] dark:text-[#abc2d3] text-[0.9rem] overflow-hidden">
                            {according.description}
                        </p>
                    </div>
                </article>
            ))}
        </div>
    );
};

export default Accordion;
              
```

# Pagination

```Reactjs

import React, {useState} from "react";

const Pagination = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = 5;

    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handlePageClick = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const renderPageNumbers = () => {
        const pageNumbers = [];

        for (let i = 1; i <= totalPages; i++) {
            pageNumbers.push(
                <button
                    key={i}
                    onClick={() => handlePageClick(i)}
                    className={`mx-1 px-3 py-1 text-[0.9rem] sm:text-[1rem] rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 transition-all dark:bg-slate-700 dark:text-[#abc2d3] duration-300 transform hover:scale-105 ${
                        currentPage === i ? "!bg-[#3B9DF8] !text-white shadow-lg" : ""
                    }`}
                >
                    {i}
                </button>
            );
        }

        return pageNumbers;
    };

    return (
        <div className="flex items-center flex-wrap justify-center mt-8 space-x-4">
            <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className="px-4 py-1 rounded-full bg-gray-200 text-gray-700 hover:bg-[#3B9DF8] hover:text-[#fff] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-gray-200 dark:bg-slate-700 dark:text-[#abc2d3] dark:disabled:bg-slate-800 dark:disabled:text-slate-500 dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-500 disabled:hover:text-gray-700 transition-all duration-300"
            >
                Previous
            </button>
            <div className="flex items-center space-x-2">
                {renderPageNumbers()}
            </div>
            <button
                onClick={handleNext}
                disabled={currentPage === totalPages}
                className={`px-4 py-1 rounded-full bg-gray-200 text-gray-700 hover:bg-[#3B9DF8] hover:text-[#fff] dark:bg-slate-700 dark:text-[#abc2d3] dark:disabled:bg-slate-800 dark:disabled:text-slate-500 dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-500 disabled:hover:bg-gray-200 disabled:hover:text-gray-700 transition-all duration-300 ${
                    currentPage === totalPages
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                }`}
            >
                Next
            </button>
        </div>
    );
};

export default Pagination;
                             
```

# Breadcrumb

```Reactjs

import React from "react";
import { Link } from "react-router-dom";
import { MdChevronRight } from "react-icons/md";
import {IoChevronBack} from "react-icons/io5";

const Breadcrumb = () => {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <button
          onClick={() => window.history.back()}
          className="p-2 rounded-full hover:bg-gray-200 bg-gray-100 dark:bg-slate-800 dark:hover:bg-gray-800 transition-colors"
        >
          <IoChevronBack className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>

        <div>
          <h1 className="text-xl font-semibold dark:text-white">Product Detail</h1>

          <nav className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            {[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/shop" },
              { label: "Electronics", href: "/shop/electronics" },
              { label: "Laptop", href: "/shop/electronics/laptop" }
            ].map((crumb, index) => (
              <div key={index} className="flex items-center">
                <Link to={crumb.href} className="hover:underline transition-colors">
                  {crumb.label}
                </Link>
                {index < 3 && (
                  <MdChevronRight className="w-3 h-3 mx-1 text-gray-400 dark:text-gray-500" />
                )}
              </div>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Breadcrumb;
                     
```

# Tabs

```Reactjs

import { useState } from "react";

const Tabs = () => {
  const [activeTab, setActiveTab] = useState(1);

  return (
    <ul className="flex items-center dark:bg-slate-800 bg-[#59bdf738] rounded-full p-1 relative">
      <div
        className={`${
          (activeTab === 1 && "translate-x-[0px]") ||
          (activeTab === 2 && "translate-x-[90px]") ||
          (activeTab === 3 && "translate-x-[186px]") ||
          (activeTab === 4 && "!w-[100px] translate-x-[290px]")
        } !bg-[#3B9DF8] absolute !text-[#fff] h-[85%] w-[95px] transition duration-700 rounded-full border-transparent cursor-pointer`}
      ></div>
      <li
        className={`${
          activeTab === 1 && " !text-[#fff]"
        } px-6 py-2 dark:text-[#abc2d3] text-[#424242] z-20 transition duration-300 rounded-full border-transparent cursor-pointer`}
        onClick={() => setActiveTab(1)}
      >
        Home
      </li>
      <li
        className={`${
          activeTab === 2 && " !text-[#fff]"
        } px-6 py-2 dark:text-[#abc2d3] text-[#424242] z-20 transition duration-300 rounded-full border-transparent cursor-pointer`}
        onClick={() => setActiveTab(2)}
      >
        About
      </li>
      <li
        className={`${
          activeTab === 3 && " !text-[#fff]"
        } px-6 py-2 dark:text-[#abc2d3] text-[#424242] z-20 transition duration-300 rounded-full border-transparent cursor-pointer`}
        onClick={() => setActiveTab(3)}
      >
        Support
      </li>
      <li
        className={`${
          activeTab === 4 && " !text-[#fff]"
        } px-6 py-2 dark:text-[#abc2d3] text-[#424242] z-20 transition duration-300 rounded-full border-transparent cursor-pointer`}
        onClick={() => setActiveTab(4)}
      >
        Contact
      </li>
    </ul>
  );
};

export default Tabs;
                
```

# Tree Dropdown

```Reactjs

import React, {useState} from "react";

// react icons
import {HiOutlineMinusSm} from "react-icons/hi";
import {GoPlus} from "react-icons/go";

const TreeDropdown = () => {

    // tree data
    const treeData = [
        {
            label: "Company Headquarters",
            children: [
                {
                    label: "HR Department",
                    children: [
                        {
                            label: "Employee Relations",
                            children: [{ label: "Benefits Team" }],
                        },
                        {
                            label: "Recruitment",
                            children: [{ label: "Talent Acquisition Team" }],
                        },
                    ],
                },
                {
                    label: "IT Department",
                    children: [
                        {
                            label: "Infrastructure Team",
                            children: [{ label: "Network Support" }],
                        },
                        {
                            label: "Software Development",
                            children: [{ label: "Frontend Team" }, { label: "Backend Team" }],
                        },
                    ],
                },
            ],
        },
        {
            label: "Regional Office",
            children: [
                {
                    label: "Sales Department",
                },
                {
                    label: "Customer Support",
                },
            ],
        },
    ];

    // Helper function to get all labels recursively
    const getAllLabels = (nodes) => {
        let labels = [];
        nodes.forEach((node) => {
            labels.push(node.label);
            if (node.children) {
                labels = labels.concat(getAllLabels(node.children));
            }
        });
        return labels;
    };

    // State to track which nodes are open
    const [openNodes, setOpenNodes] = useState(getAllLabels(treeData));

    // Toggle node open/close state
    const toggleNode = (node) => {
        if (openNodes.includes(node.label)) {
            setOpenNodes(openNodes.filter((n) => n !== node.label));
        } else {
            setOpenNodes([...openNodes, node.label]);
        }
    };

    // Check if node is open
    const isOpen = (node) => openNodes.includes(node.label);

    // Recursive rendering of tree nodes
    const renderTree = (nodes, level = 0) => {
        return (
            <ul className="space-y-2">
                {nodes.map((node, index) => (
                    <li key={node.label} className="ml-2 relative">
                        {/* Node Label */}
                        <div
                            className={`cursor-pointer py-1 px-3 flex items-center rounded-md gap-[10px] hover:bg-blue-50 hover:text-blue-800 group dark:text-[#abc2d3] dark:hover:text-[#abc2d3] dark:hover:bg-slate-800 transition-all duration-200`}
                        >
                            {node.children && (
                                <span className="text-gray-500 dark:text-[#abc2d3] z-10">
                  {isOpen(node) ? (
                      <HiOutlineMinusSm
                          onClick={() => toggleNode(node)}
                          className="group-hover:text-blue-800 text-[1.2rem] dark:bg-slate-900 dark:border-slate-700 bg-white transition-all duration-200 border border-gray-300"
                      />
                  ) : (
                      <GoPlus
                          onClick={() => toggleNode(node)}
                          className="group-hover:text-blue-800 transition-all duration-200 bg-white text-[1.2rem] border border-gray-300"
                      />
                  )}
                </span>
                            )}
                            {node.label}
                        </div>

                        {/* Border extension for parent node to connect to children */}

                        <div
                            style={{
                                transition:
                                    "max-height 0.3s ease-in-out, opacity 0.2s ease-in-out",
                            }}
                            className={`${
                                node.children && isOpen(node) && index !== nodes.length - 1
                                    ? "max-h-full opacity-100"
                                    : "max-h-0 opacity-0"
                            } transition-all duration-500 absolute dark:bg-slate-700 left-[21px] top-6 w-[1px] bg-gray-200 h-full`}
                        ></div>

                        {/* Render children nodes */}
                        <div
                            className={`ml-6 overflow-hidden transition-all duration-500 ease-in-out ${
                                isOpen(node)
                                    ? "max-h-[500px] opacity-100"
                                    : "max-h-0 opacity-0"
                            }`}
                            style={{
                                transition:
                                    "max-height 0.3s ease-in-out, opacity 0.2s ease-in-out",
                            }}
                        >
                            <ul>{node.children && renderTree(node.children, level + 1)}</ul>
                        </div>
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <div>
            {renderTree(treeData)}
        </div>
    );
};

export default TreeDropdown;
              
                    
```

# Alert Message

```Reactjs


import React from "react";

// react icons
import {IoCheckmarkDoneCircleOutline, IoWarningOutline} from "react-icons/io5";
import {MdErrorOutline, MdOutlineInfo} from "react-icons/md";
import {HiOutlineXMark} from "react-icons/hi2";

const AlertMessage = () => {
    return (
        <div className="w-full h-full flex flex-col gap-4">
            <div className=" p-3 flex items-center justify-between dark:bg-green-800/40 bg-[#edf7ed] rounded">
                <div className="flex items-center gap-3">
                    <IoCheckmarkDoneCircleOutline className="text-[#418944] text-[1.5rem] dark:text-green-500"/>
                    <p className="text-[#418944] text-[1rem] dark:text-green-500">
                        This is a success Alert.
                    </p>
                </div>
                <HiOutlineXMark
                    className="text-[#418944] dark:text-green-500 text-[1.8rem] p-1 rounded-full hover:bg-[#41894317] cursor-pointer active:scale-[0.9]"/>
            </div>
            
        </div>
    );
};

export default AlertMessage;
              
```

# Loader

```Reactjs

import React from 'react';

const Loader = () => {
    const spinnerDivs = Array.from({ length: 10 }).map((_, index) => {
        const delay = (index + 1) * 0.1;
        const rotation = (index + 1) * 36;
        const translation = 150;

        return (
            <div key={index} className='absolute w-[50%] h-[140%] bg-primary'
                style={{
                    '--delay': delay,
              '--rotation': rotation,
              '--translation': translation,
              transform: `rotate(calc(var(--rotation) * 1deg)) translate(0, calc(var(--translation) * 1%))`,
              animation: `spinner-animation 1s calc(var(--delay) * 1s) infinite ease`}}
            ></div> );
          });


    return (
          <div className='absolute w-[9px] h-[9px]'>
            {spinnerDivs}
            <style>
              {`
                @keyframes spinner-animation {
                0%, 10%, 20%, 30%, 50%, 60%, 70%, 80%, 90%, 100% {
                transform: rotate(calc(var(--rotation) * 1deg)) translate(0, calc(var(--translation) * 1%));
               }
               50% {
                transform: rotate(calc(var(--rotation) * 1deg)) translate(0, calc(var(--translation) * 1.5%));
               }
              }
            `}
            </style>
          </div>
          );
          };

export default Loader;
          
```

# Table

```Reactjs

import React, {useEffect, useMemo, useRef, useState} from "react";

// react icons
import {HiOutlineArrowsUpDown} from "react-icons/hi2";
import {BsChevronLeft, BsChevronRight, BsThreeDotsVertical} from "react-icons/bs";
import {MdDeleteOutline, MdOutlineEdit} from "react-icons/md";
import {IoEyeOutline} from "react-icons/io5";
import {IoIosArrowDown} from "react-icons/io";

const Table = () => {
    const initialData = Array.from({ length: 35 }, (_, index) => ({
        id: index + 1,
        name: `User ${index + 1}`,
        email: `user${index + 1}@example.com`,
        role: index % 3 === 0 ? "Admin" : index % 2 === 0 ? "Editor" : "User",
        status: index % 2 === 0 ? "Active" : "Inactive",
    }));

    const [data, setData] = useState(initialData);
    const [search, setSearch] = useState("");
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: "asc",
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isOpen, setIsOpen] = useState(false);
    const [openActionMenuId, setOpenActionMenuId] = useState(null);

    const selectRef = useRef(null);

    const toggleActionMenu = (id) => {
        setOpenActionMenuId(openActionMenuId === id ? null : id);
    };

    // Handle search
    const filteredData = useMemo(() => {
        return data.filter((item) =>
            Object.values(item).some((value) =>
                value.toString().toLowerCase().includes(search.toLowerCase())
            )
        );
    }, [data, search]);

    // Handle sort
    const handleSort = (key) => {
        let direction = "asc";
        if (sortConfig.key === key && sortConfig.direction === "asc") {
            direction = "desc";
        }
        setSortConfig({ key, direction });
    };

    const sortedData = useMemo(() => {
        if (!sortConfig.key) return filteredData;

        return [...filteredData].sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) {
                return sortConfig.direction === "asc" ? -1 : 1;
            }
            if (a[sortConfig.key] > b[sortConfig.key]) {
                return sortConfig.direction === "asc" ? 1 : -1;
            }
            return 0;
        });
    }, [filteredData, sortConfig]);

    // Pagination calculations
    const totalPages = Math.ceil(sortedData.length / pageSize);

    const paginatedData = sortedData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const handlePageChange = (page) => {
        setCurrentPage(Math.min(Math.max(1, page), totalPages));
    };

    const handleOptionClick = (value) => {
        setPageSize(Number(value));
        setCurrentPage(1);
        setIsOpen(false);
    };

    const handleToggle = () => setIsOpen((prev) => !prev);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (selectRef.current && !selectRef.current.contains(event.target)) {
                setOpenActionMenuId(null)
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () =>
            document.removeEventListener("mousedown", () => {
                handleOutsideClick();
            });
    }, []);

    return (
        <div className="customTable overflow-y-auto p-8 mb-4 flex items-center flex-col gap-5 justify-center">
            <div className="w-full mx-auto p-4">
                <div className="mb-4 flex items-center justify-between">
                    <input
                        placeholder="Search..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="max-w-sm dark:bg-slate-900 dark:border-slate-700 dark:text-[#abc2d3] dark:placeholder:text-slate-500 py-2.5 px-4 border border-gray-200 rounded-md outline-none focus:border-blue-300"
                    />
                </div>

                <div className="rounded-md border dark:border-slate-700 overflow-hidden border-gray-200 w-full">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-100 dark:bg-slate-900">
                        <tr>
                            {Object.keys(initialData[0]).map(
                                (key) =>
                                    key !== "id" && (
                                        <th
                                            key={key}
                                            className="p-3 text-left font-medium dark:text-[#abc2d3] text-gray-700 cursor-pointer"
                                        >
                                            <div className="flex items-center gap-[5px]">
                                                {key.charAt(0).toUpperCase() + key.slice(1)}
                                                <HiOutlineArrowsUpDown
                                                    onClick={() => handleSort(key)}
                                                    className="hover:bg-gray-200 dark:hover:bg-slate-800 p-[5px] rounded-md text-[1.6rem]"/>
                                            </div>
                                        </th>
                                    )
                            )}
                            <th className="p-3 text-left dark:text-[#abc2d3] font-medium text-gray-700">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {paginatedData.map((item, index) => (
                            <tr
                                key={item.id}
                                className="border-t border-gray-200 dark:border-slate-700 dark:hover:bg-slate-900 hover:bg-gray-50"
                            >
                                {Object.entries(item).map(
                                    ([key, value]) =>
                                        key !== "id" && (
                                            <td key={key} className="p-3 dark:text-[#abc2d3]">
                                                {value}
                                            </td>
                                        )
                                )}
                                <td className="p-3 relative">
                                    <BsThreeDotsVertical
                                        onClick={() => toggleActionMenu(item.id)}
                                        className="action-btn action-btn dark:text-[#abc2d3] text-gray-600 cursor-pointer"
                                    />

                                    <div
                                        className={`${
                                            openActionMenuId === item.id
                                                ? "opacity-100 scale-[1] z-30"
                                                : "opacity-0 scale-[0.8] z-[-1]"
                                        }
                                        ${index > 2 ? "bottom-[90%]" : "top-[90%]"}
                                        zenui-table absolute right-[80%] p-1.5 rounded-md bg-white shadow-md min-w-[160px] dark:bg-slate-800 transition-all duration-100`}
                                    >
                                        <p className="flex items-center gap-[8px] dark:text-[#abc2d3] dark:hover:bg-slate-900/50 text-[0.9rem] py-1.5 px-2 w-full rounded-md text-gray-700 cursor-pointer hover:bg-gray-50 transition-all duration-200">
                                            <MdOutlineEdit/>
                                            Edit
                                        </p>
                                        <p className="flex items-center gap-[8px] dark:text-[#abc2d3] dark:hover:bg-slate-900/50 text-[0.9rem] py-1.5 px-2 w-full rounded-md text-gray-700 cursor-pointer hover:bg-gray-50 transition-all duration-200">
                                            <MdDeleteOutline/>
                                            Delete
                                        </p>
                                        <p className="flex items-center gap-[8px] dark:text-[#abc2d3] dark:hover:bg-slate-900/50 text-[0.9rem] py-1.5 px-2 w-full rounded-md text-gray-700 cursor-pointer hover:bg-gray-50 transition-all duration-200">
                                            <IoEyeOutline/>
                                            View Details
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    {!paginatedData?.length && (
                        <p className="text-[0.9rem] text-gray-500 py-6 text-center w-full">
                            No data found!
                        </p>
                    )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-[5px]">
                        <div className="text-sm dark:text-[#abc2d3] text-gray-500">
                            Showing {(currentPage - 1) * pageSize + 1} to{" "}
                            {Math.min(currentPage * pageSize, sortedData.length)}{" "}
                            of {sortedData.length} results
                        </div>

                        <div ref={selectRef} className="relative w-44">
                            <button
                                onClick={handleToggle}
                                className="w-max px-2 py-0.5 text-left bg-white border dark:bg-slate-900 dark:border-slate-700 dark:text-[#abc2d3] dark:hover:border-slate-700 border-gray-300 rounded shadow-sm flex items-center justify-between gap-[10px] hover:border-gray-400 focus:outline-none"
                            >
                                {pageSize}

                                <IoIosArrowDown
                                    className={`${
                                        isOpen ? "rotate-[180deg]" : "rotate-0"
                                    } transition-all duration-200`}
                                />
                            </button>
                            {isOpen && (
                                <div className="absolute dark:bg-slate-800 dark:border-slate-700 dark:text-[#abc2d3] overflow-hidden w-max mt-1 bg-white border border-gray-300 rounded shadow-lg">
                                    <div
                                        className="px-4 py-2 cursor-pointer dark:hover:bg-slate-900/50 hover:bg-gray-100"
                                        onClick={() => handleOptionClick(5)}
                                    >
                                        5
                                    </div>
                                    <div
                                        className="px-4 py-2 cursor-pointer dark:hover:bg-slate-900/50 hover:bg-gray-100"
                                        onClick={() => handleOptionClick(10)}
                                    >
                                        10
                                    </div>
                                    <div
                                        className="px-4 py-2 cursor-pointer dark:hover:bg-slate-900/50 hover:bg-gray-100"
                                        onClick={() => handleOptionClick(20)}
                                    >
                                        20
                                    </div>
                                    <div
                                        className="px-4 py-2 cursor-pointer dark:hover:bg-slate-900/50 hover:bg-gray-100"
                                        onClick={() => handleOptionClick(50)}
                                    >
                                        50
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="border border-gray-200 dark:text-[#abc2d3] dark:border-slate-700 dark:hover:bg-slate-900 hover:bg-gray-50 cursor-pointer px-[10px] text-[0.9rem] py-[5px] rounded-md"
                        >
                            <BsChevronLeft/>
                        </button>

                        {/* Page Numbers */}
                        <div className="flex items-center gap-1">
                            {Array.from(
                                {length: Math.min(5, totalPages)},
                                (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => handlePageChange(pageNum)}
                                            className={`${
                                                pageNum === currentPage &&
                                                "bg-black dark:bg-slate-800 text-white"
                                            } border border-gray-200 dark:text-[#abc2d3] dark:border-slate-700 dark:hover:bg-slate-900 px-[10px] text-[0.9rem] py-[1px] rounded-md`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                }
                            )}
                        </div>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="border border-gray-200 dark:text-[#abc2d3] dark:border-slate-700 dark:hover:bg-slate-900 px-[10px] cursor-pointer hover:bg-gray-50 text-[0.9rem] py-[5px] rounded-md"
                        >
                            <BsChevronRight/>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Table;
          
```

# Tooltip

```Reactjs


import React from "react";

const Tooltip = () => {
    return (
        <div className="flex items-center gap-6">         
            <div className="relative group">
                <button
                    className="px-3 py-2 border dark:border-slate-700 dark:text-[#abc2d3] border-gray-800 rounded text-gray-800 ">
                    Center
                </button>

                <div
                    className=" absolute bottom-[-100%] right-[6%] opacity-0 invisible group-hover:visible group-hover:opacity-100 group-hover:scale-[1] scale-[0.7] transition-all duration-300 before:w-[20px] before:h-[20px] dark:before:bg-slate-800 before:bg-[#8d8d8d] before:z-[-1] before:absolute before:top-[-35%] before:left-1/3 before:rotate-[45deg] before:rounded-b-3xl">
                      <span
                          className="text-[0.9rem] bg-[#8d8d8d] dark:bg-slate-800 dark:text-[#abc2d3] text-white rounded px-3 py-2 ">
                        Center
                      </span>
                </div>
            </div>            
        </div>
    );
};

export default Tooltip;
                                  
```