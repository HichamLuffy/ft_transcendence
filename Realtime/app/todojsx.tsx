 return(
    <div>
      {
        Object.entries(data).map(([key, value]) => {
          const notifs = data[key] as []
          return(
            <>
            <h1 className="text-primary font-bold">{key}</h1>
            <div>
              
              {notifs.map((notify) => {
          const isUnread = !notify.is_read;
          return (
            <li
              key={notify.id}
              data-notification-id={notify.id}
              // ref={(element) => {
              //   if (element) {
              //     notificationRefs.current.set(notify.id, element);
              //   } else {
              //     notificationRefs.current.delete(notify.id);
              //   }
              // }}
              className={`my-1  gap-3 rounded-md border-b border-gray-200 p-3 transition-colors ${
                isUnread
                  ? "border-l-4 border-l-blue-500 bg-[var(--tint)] hover:bg-blue-50"
                  : "bg-white hover:bg-[var(--tint)]"
              }`}
            >
              <div className="flex justify-center items-center gap-2">
               {(
                  <Circle className={`${isUnread? '' : 'hidden'} size-3 fill-[var(--accent-deep)] text-[var(--accent-deep)]`} />
                )}
              <span className="">
                {/* {ProfileAvatar(notify.type_enum)} */}
              </span>
              
              {/* <span className="font-medium text-gray-900">
                {notify.title || "New update"}
              </span>{" "} */}
            
              <span className="min-w-0 flex-1 text-sm text-gray-700">
                {notify.body}
              </span>
                {/* {renderNotificationActions(notify)} */}

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-gray-500">
                  {/* {getTimeAgo(notify.created_at)} */}
                </span>

                {/* {(
                  <Circle className={`${isUnread? '' : 'hidden'} size-3 fill-[var(--accent-deep)] text-[var(--accent-deep)]`} />
                )} */}
              </div>
        </div>
            </li>
          );
        })}

            </div>
            </>
          )
      })
    }
    </div>